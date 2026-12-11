/* Lecture d'intervals.icu depuis le téléphone (l'appli n'a pas de serveur).
   intervals.icu reçoit les données de la montre Garmin. API : https://intervals.icu/api/v1 (clé personnelle, auth Basic). */
import { addDays, toIso, vdotFromPerformance, type DayMetrics } from '@/engine';
import type { PastRun, ReferencePerformance, RunnerData } from './types';

const BASE = 'https://intervals.icu/api/v1';
/** Sommeil et HRV : 8 semaines suffisent pour la normale du coureur. */
const HISTORY_DAYS = 56;
/** Courses : 12 mois, pour retrouver un niveau même après une pause. */
const RUNS_HISTORY_DAYS = 365;
/** Une course plus courte ne donne pas un VDOT fiable. */
const MIN_REFERENCE_KM = 3;

export class IntervalsError extends Error {}

export interface IntervalsSettings {
  intervalsKey: string;
  athleteId: string;
}

export const intervalsAuthHeader = (apiKey: string) => 'Basic ' + btoa('API_KEY:' + apiKey);

interface Activity {
  start_date_local?: string;
  type?: string;
  name?: string;
  distance?: number;
  moving_time?: number;
  average_heartrate?: number;
  icu_training_load?: number;
}
interface Wellness {
  id: string;
  sleepSecs?: number | null;
  hrv?: number | null;
  restingHR?: number | null;
}

async function getJson<T>(url: string, apiKey: string, fetchFn: typeof fetch): Promise<T[]> {
  let res: Response;
  try {
    res = await fetchFn(url, { headers: { Authorization: intervalsAuthHeader(apiKey), Accept: 'application/json' } });
  } catch {
    throw new IntervalsError('intervals.icu est injoignable (réseau coupé, ou le navigateur bloque l’appel).');
  }
  if (res.status === 401 || res.status === 403) throw new IntervalsError('intervals.icu refuse la clé ou l’identifiant : vérifie la clé API et l’Athlete ID dans les réglages.');
  if (!res.ok) throw new IntervalsError('intervals.icu a répondu avec l’erreur ' + res.status + '.');
  return (await res.json()) as T[];
}

export async function fetchRunnerData(settings: IntervalsSettings, today: Date, fetchFn: typeof fetch = fetch, manualReference?: Pick<ReferencePerformance, 'distanceM' | 'timeMin' | 'label'>): Promise<RunnerData> {
  const oldest = toIso(addDays(today, -HISTORY_DAYS));
  const newest = toIso(today);
  const q = `?oldest=${oldest}&newest=${newest}`;
  const id = encodeURIComponent(settings.athleteId);
  const [activities, wellness] = await Promise.all([
    getJson<Activity>(`${BASE}/athlete/${id}/activities?oldest=${toIso(addDays(today, -RUNS_HISTORY_DAYS))}&newest=${newest}`, settings.intervalsKey, fetchFn),
    getJson<Wellness>(`${BASE}/athlete/${id}/wellness${q}`, settings.intervalsKey, fetchFn),
  ]);

  const runs: PastRun[] = [];
  const loadByDate = new Map<string, number>();
  for (const a of activities) {
    const date = a.start_date_local?.slice(0, 10);
    if (!date) continue;
    if (a.icu_training_load) loadByDate.set(date, (loadByDate.get(date) ?? 0) + a.icu_training_load);
    if (!/run/i.test(a.type ?? '') || !a.distance || !a.moving_time) continue;
    const km = a.distance / 1000;
    const min = a.moving_time / 60;
    runs.push({ date, title: a.name ?? 'Course', km, min, avgPace: min / km, avgHr: a.average_heartrate ?? 0 });
  }
  runs.sort((a, b) => a.date.localeCompare(b.date));
  if (!runs.length && !manualReference) throw new IntervalsError('Aucune course trouvée dans intervals.icu sur les 12 derniers mois : il en faut au moins une pour calculer ton niveau. Importe ton historique Garmin dans intervals.icu (voir docs/mise-en-route.md).');

  // Chaque mesure se replie séparément : un jour sans FC de repos garde son sommeil et sa HRV, et inversement.
  // Une valeur nulle ou négative est une mesure manquante. Les mesures datées après aujourd'hui (fuseau) sont ignorées.
  const valid = (v: number | null | undefined) => (typeof v === 'number' && v > 0 ? v : undefined);
  const known = wellness.filter(w => w.id <= newest).sort((a, b) => a.id.localeCompare(b.id));
  const sleepKnown = known.filter(w => valid(w.sleepSecs));
  if (!sleepKnown.length) throw new IntervalsError('intervals.icu n’a pas de sommeil sur les 8 dernières semaines : vérifie que la montre synchronise bien cette mesure.');

  const byId = new Map(known.map(w => [w.id, w]));
  const first = (pick: (w: Wellness) => number | null | undefined) => known.map(w => valid(pick(w))).find(v => v !== undefined) ?? 0;
  // Avant la première mesure d'une valeur, on prend cette première mesure ; ensuite, la dernière connue.
  let sleepSecs = first(w => w.sleepSecs), hrv = first(w => w.hrv), rhr = first(w => w.restingHR);
  const days: DayMetrics[] = [];
  for (let d = new Date(known[0]!.id.replace(/-/g, '/')); toIso(d) <= newest; d = addDays(d, 1)) {
    const date = toIso(d);
    const w = byId.get(date);
    sleepSecs = valid(w?.sleepSecs) ?? sleepSecs;
    hrv = valid(w?.hrv) ?? hrv;
    rhr = valid(w?.restingHR) ?? rhr;
    days.push({ date, sleep: sleepSecs / 3600, hrv, rhr, load: loadByDate.get(date) ?? 0 });
  }

  // Niveau : la meilleure course des 8 dernières semaines ; à défaut, la meilleure des 12 mois (borne haute après une pause).
  const recentSince = toIso(addDays(today, -HISTORY_DAYS));
  const scored = runs.filter(r => r.km >= MIN_REFERENCE_KM).map(r => ({ r, vdot: vdotFromPerformance(r.km * 1000, r.min) }));
  const best = (scored.some(x => x.r.date >= recentSince) ? scored.filter(x => x.r.date >= recentSince) : scored).sort((a, b) => b.vdot - a.vdot)[0];
  if (!best && !manualReference) throw new IntervalsError('Aucune course d’au moins 3 km sur 12 mois : saisis ta meilleure performance récente dans Réglages pour calculer ton niveau.');

  return {
    simulated: false,
    days,
    runs,
    reference: !best ? { ...manualReference!, date: newest } : { distanceM: Math.round(best.r.km * 1000), timeMin: best.r.min, label: `${Math.round(best.r.km * 10) / 10} km`.replace('.', ','), date: best.r.date },
  };
}
