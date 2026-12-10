import { addDays, mondayOf, toIso } from './dates';
import { DISTANCES } from './distances';
import type { Goal } from './goal';
import { MAX_HARD_SHARE, MAX_VOLUME_INCREASE } from './guardrails';
import { SESSIONS, hardMin, isIntense, qualityTitle, sessionKm, sessionMin, type PhaseId, type Session } from './sessions';
import type { DistanceId, Questionnaire } from './types';
import { midPace, trainingPaces, type TrainingPaces } from './vdot';

export interface Phase { id: PhaseId; label: string; weeks: number }

export interface PlannedSession extends Session {
  id: string;
  date: string;
  /** 0 = lundi … 6 = dimanche. */
  day: number;
  km: number;
  min: number;
  adapted?: boolean;
}

export interface Week {
  index: number;
  phase: PhaseId;
  /** Volume réellement prescrit (somme des séances), en km. */
  km: number;
  /** Volume visé par la progression, en km. */
  plannedKm: number;
  recovery: boolean;
  taper: boolean;
  vdot: number;
  sessions: PlannedSession[];
}

export interface Plan {
  phases: Phase[];
  weeks: Week[];
  goal: Goal;
  /** Volume hebdomadaire du coureur au départ, en km. */
  startKm: number;
  createdAt: string;
}

export function phasesFor(weeks: number, distance: DistanceId): Phase[] {
  const taper = distance === 'semi' || distance === 'marathon' ? 2 : 1;
  const base = Math.max(2, Math.round((weeks - taper) * 0.45));
  return [
    { id: 'base', label: 'Base', weeks: base },
    { id: 'dev', label: 'Développement', weeks: weeks - taper - base },
    { id: 'taper', label: 'Affûtage', weeks: taper },
  ];
}

export function phaseOfWeek(phases: Phase[], w: number): PhaseId {
  let acc = 0;
  for (const p of phases) {
    acc += p.weeks;
    if (w < acc) return p.id;
  }
  return 'taper';
}

interface VolumeTarget { km: number; recovery: boolean; taper: boolean }

/** Progression du volume : +8 % par semaine de charge jusqu'au pic, une semaine allégée après 3 semaines de charge. */
function weeklyVolumes(startKm: number, weeks: number, phases: Phase[], distance: DistanceId): VolumeTarget[] {
  const peak = Math.max(DISTANCES[distance].peakKm, startKm);
  const vols: VolumeTarget[] = [];
  let load = startKm;
  let sinceRecovery = 0;
  for (let w = 0; w < weeks; w++) {
    if (phaseOfWeek(phases, w) === 'taper') {
      const left = weeks - w; // 2 -> 0.75, 1 -> 0.55
      vols.push({ km: Math.round(load * (left >= 2 ? 0.75 : 0.55)), recovery: false, taper: true });
      continue;
    }
    if (sinceRecovery === 3 && w < weeks - 2) {
      vols.push({ km: Math.round(load * RECOVERY_SHARE), recovery: true, taper: false });
      sinceRecovery = 0;
      continue;
    }
    if (w > 0) load = Math.min(load * 1.08, peak);
    vols.push({ km: Math.round(load), recovery: false, taper: false });
    sinceRecovery++;
  }
  return vols;
}

/** Jours des séances de qualité : jamais deux jours de suite, de préférence pas la veille de la sortie longue. */
function placeQuality(days: number[], longDay: number, n: number): number[] {
  const score = (d: number) => (d === (longDay + 6) % 7 ? 10 : 0) + (d === (longDay + 1) % 7 ? 3 : 0);
  const cands = days.filter(d => d !== longDay).sort((a, b) => score(a) - score(b) || a - b);
  const chosen: number[] = [];
  for (const d of cands) {
    if (chosen.length >= n) break;
    if (chosen.some(c => Math.abs(c - d) === 1 || Math.abs(c - d) === 6)) continue;
    chosen.push(d);
  }
  return chosen;
}

/** Retire la dernière répétition d'une séance de qualité (2 au minimum). Rend false s'il n'y avait rien à retirer. */
function dropRep(s: Session): boolean {
  const reps = () => s.blocks.filter(b => b.kind === s.key);
  if (s.type !== 'quality' || reps().length <= 2) return false;
  const i = s.blocks.map(b => b.kind).lastIndexOf(s.key!);
  s.blocks.splice(i - 1, 2);
  const r = reps();
  r.forEach((b, k) => (b.label = k + 1 + '/' + r.length));
  Object.assign(s, qualityTitle(s.key!, r.length, r[0]!.dur));
  return true;
}

/** Volume d'entraînement, course exclue. */
const weekKm = (sessions: Record<number, Session>) =>
  Object.values(sessions).reduce((a, s) => a + (s.type === 'race' ? 0 : sessionKm(s)), 0);
const weekHardShare = (sessions: Record<number, Session>) => {
  const all = Object.values(sessions);
  return all.reduce((a, s) => a + hardMin(s), 0) / all.reduce((a, s) => a + sessionMin(s), 0);
};

/** Répartition 80/20 : on retire les lignes droites, puis le bloc à allure marathon de la sortie longue,
    puis des répétitions, puis on change des séances de qualité en footings, jusqu'à repasser sous 20 %.
    Rend true si la semaine a changé. */
function enforce8020(sessions: Record<number, Session>, qDays: number[], p: TrainingPaces, longDay: number): boolean {
  if (Object.values(sessions).some(s => s.type === 'race')) return false; // la course est l'objectif
  const over = () => weekHardShare(sessions) > MAX_HARD_SHARE;
  if (!over()) return false;
  for (const [d, s] of Object.entries(sessions)) if (over() && s.title === 'Footing + lignes droites') sessions[+d] = SESSIONS.easy(p, sessionKm(s));
  const long = sessions[longDay];
  if (over() && long?.type === 'long' && long.blocks.some(b => b.kind === 'M')) sessions[longDay] = SESSIONS.long(p, sessionKm(long), 'base');
  for (const d of qDays.slice().reverse()) while (over() && dropRep(sessions[d]!));
  for (const d of qDays.slice().reverse()) if (over()) sessions[d] = SESSIONS.easy(p, sessionKm(sessions[d]!));
  return true;
}

const RACE_DAY = 6;
/** Plus court footing prescrit, en km. */
const MIN_EASY_KM = 4;
/** Plus courte sortie longue prescrite, en km. */
const MIN_LONG_KM = 6;
/** Part de la dernière semaine de charge visée par une semaine allégée. */
const RECOVERY_SHARE = 0.8;

export function buildPlan(q: Questionnaire, goal: Goal, vdotNow: number, startKm: number, startDate: Date): Plan {
  const weeks = goal.weeks;
  const phases = phasesFor(weeks, goal.distance);
  const vols = weeklyVolumes(startKm, weeks, phases, goal.distance);
  const counters: Partial<Record<PhaseId, { T: number; I: number }>> = {};
  const monday = mondayOf(startDate);
  const days = q.days.slice().sort((a, b) => a - b);
  const out: Week[] = [];
  // Garde-fous 1 et 2 : on compte en volume réellement prescrit, à partir du volume actuel du coureur.
  let lastLoadKm = startKm;
  let prevSundayIntense = false;

  for (let w = 0; w < weeks; w++) {
    const ph = phaseOfWeek(phases, w);
    const counter = (counters[ph] ??= { T: 0, I: 0 });
    const vol = vols[w]!;
    const lastWeek = w === weeks - 1;
    const target = vol.taper ? Math.min(vol.km, lastLoadKm * (weeks - w >= 2 ? 0.75 : 0.55))
                 : vol.recovery ? Math.min(vol.km, lastLoadKm * RECOVERY_SHARE)
                 : Math.min(vol.km, lastLoadKm * MAX_VOLUME_INCREASE);
    // Allures : le VDOT monte vers la cible par paliers de 4 semaines (réestimation).
    const vdot = vdotNow + (goal.vdotTarget - vdotNow) * Math.min(1, (Math.floor(w / 4) * 4) / weeks);
    const p = trainingPaces(vdot);
    const nQ = lastWeek || ph === 'base' ? 1 : q.freq >= 4 && !vol.recovery ? 2 : 1;
    // Garde-fou 3 : pas de qualité le lendemain d'une séance intense, ni la veille de la course.
    const blocked = [...(prevSundayIntense ? [0] : []), ...(lastWeek ? [RACE_DAY - 1] : [])];
    const qDays = placeQuality(days.filter(d => !blocked.includes(d)), q.longDay, nQ);
    const sessions: Record<number, Session> = {};

    if (!lastWeek) {
      const longKm = Math.min(vol.km * 0.3, q.maxMin / midPace(p.E));
      sessions[q.longDay] = SESSIONS.long(p, Math.max(8, longKm), ph, goal.distance);
    }
    // Qualité : alterner seuil et fractionné.
    qDays.forEach((d, i) => {
      const useI = ph === 'dev' ? i === 1 || (nQ === 1 && w % 2 === 1) : ph === 'taper' && i === 0 && goal.distance === '5k';
      sessions[d] = useI ? SESSIONS.intervals(p, counter.I++, ph) : SESSIONS.tempo(p, counter.T++, ph);
    });
    if (lastWeek) sessions[RACE_DAY] = SESSIONS.race(p, goal.distance, goal.time);

    // Volume visé : si la sortie longue et la qualité le dépassent déjà, on les raccourcit.
    const over = () => weekKm(sessions) - target;
    const long = sessions[q.longDay];
    if (over() > 0 && long?.type === 'long')
      sessions[q.longDay] = SESSIONS.long(p, Math.max(MIN_LONG_KM, sessionKm(long) - over()), ph, goal.distance);
    for (const d of qDays.slice().reverse()) while (over() > 0 && dropRep(sessions[d]!));
    for (const d of qDays.slice().reverse()) if (over() > 0) delete sessions[d];
    const long2 = sessions[q.longDay];
    if (over() > 0 && long2?.type === 'long')
      sessions[q.longDay] = SESSIONS.long(p, Math.max(MIN_EASY_KM, sessionKm(long2) - over()), ph, goal.distance);

    // Footings sur les jours restants avec le volume qui reste, puis répartition 80/20.
    // L'allègement 80/20 libère du volume : on remplit à nouveau tant qu'il change quelque chose.
    const free = days.filter(d => !(d in sessions) && !(lastWeek && d >= RACE_DAY - 1));
    for (let pass = 0; pass < 5; pass++) {
      for (const d of free) delete sessions[d];
      // Un footing ne dépasse ni la sortie longue ni la durée maximale d'une séance.
      const longNow = sessions[q.longDay];
      const maxEasyKm = Math.min(longNow?.type === 'long' ? sessionKm(longNow) : Infinity, q.maxMin / midPace(p.E));
      let n = free.length;
      while (n > 0 && -over() / n < MIN_EASY_KM) n--;
      free.slice(0, n).forEach((d, i) => {
        const km = Math.min(-over() / (n - i), maxEasyKm);
        sessions[d] = i === 0 && ph !== 'taper' ? SESSIONS.strides(p, km) : SESSIONS.easy(p, km);
      });
      if (!enforce8020(sessions, qDays.filter(d => sessions[d]?.type === 'quality'), p, q.longDay)) break;
    }

    const list: PlannedSession[] = [];
    for (let d = 0; d < 7; d++) {
      const base = { id: 'w' + w + 'd' + d, date: toIso(addDays(monday, w * 7 + d)), day: d };
      const s = sessions[d];
      list.push(s ? { ...base, ...s, km: sessionKm(s), min: sessionMin(s) }
                  : { ...base, type: 'rest', title: 'Repos', short: 'Repos', blocks: [], km: 0, min: 0 });
    }
    if (!vol.recovery && !vol.taper) lastLoadKm = weekKm(sessions);
    prevSundayIntense = isIntense(sessions[6]);
    out.push({ index: w, phase: ph, km: list.reduce((a, s) => a + s.km, 0), plannedKm: vol.km, recovery: vol.recovery, taper: vol.taper, vdot, sessions: list });
  }
  return { phases, weeks: out, goal, startKm, createdAt: toIso(startDate) };
}
