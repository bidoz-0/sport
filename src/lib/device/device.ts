/* Tout ce que l'appli garde, sur le téléphone seulement (localStorage) : réglages, clés et plan.
   Rien ne part vers un serveur à nous : il n'y en a pas. */
import type { CoachState } from '../coach/state';
import type { ReferencePerformance, RunnerData } from '../data/types';

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface Settings {
  intervalsKey: string;
  athleteId: string;
  geminiKey: string;
}

const SETTINGS_KEY = 'allure.reglages';
const STATE_KEY = 'allure.etat';
const DATA_KEY = 'allure.donnees';
const REFERENCE_KEY = 'allure.reference';
const EMPTY: Settings = { intervalsKey: '', athleteId: '', geminiKey: '' };

function readJson(storage: KeyValueStorage, key: string): unknown {
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function loadSettings(storage: KeyValueStorage): Settings {
  const v = readJson(storage, SETTINGS_KEY);
  if (!v || typeof v !== 'object') return { ...EMPTY };
  const o = v as Record<string, unknown>;
  const str = (k: keyof Settings) => (typeof o[k] === 'string' ? (o[k] as string).trim() : '');
  return { intervalsKey: str('intervalsKey'), athleteId: str('athleteId'), geminiKey: str('geminiKey') };
}

export function saveSettings(storage: KeyValueStorage, s: Settings): void {
  const clean: Settings = { intervalsKey: s.intervalsKey.trim(), athleteId: s.athleteId.trim(), geminiKey: s.geminiKey.trim() };
  storage.setItem(SETTINGS_KEY, JSON.stringify(clean));
}

export function loadState(storage: KeyValueStorage): CoachState | null {
  const v = readJson(storage, STATE_KEY) as Partial<CoachState> | null;
  return v && typeof v === 'object' && v.version === 1 && v.plan && v.goal ? (v as CoachState) : null;
}

export function saveState(storage: KeyValueStorage, state: CoachState): void {
  storage.setItem(STATE_KEY, JSON.stringify(state));
}

/** Dernière lecture réussie d'intervals.icu : sert quand la synchro échoue (hors ligne), pour ne pas retomber sur le coureur fictif. */
export interface RunnerCache { data: RunnerData; fetchedAt: string }

export function saveRunnerCache(storage: KeyValueStorage, data: RunnerData, fetchedAt: string): void {
  if (data.simulated) return;
  try {
    storage.setItem(DATA_KEY, JSON.stringify({ data, fetchedAt }));
  } catch {
    // stockage plein : on s'en passe, la synchro suivante réessaiera
  }
}

export function loadRunnerCache(storage: KeyValueStorage): RunnerCache | null {
  const v = readJson(storage, DATA_KEY) as Partial<RunnerCache> | null;
  const d = v?.data;
  return d && d.simulated === false && Array.isArray(d.days) && d.days.length && Array.isArray(d.runs) && d.reference && typeof v?.fetchedAt === 'string'
    ? { data: d, fetchedAt: v.fetchedAt } : null;
}

/** Meilleure performance récente saisie par le coureur, utilisée seulement si intervals.icu n'a aucune course d'au moins 3 km. */
export type ManualReference = Pick<ReferencePerformance, 'distanceM' | 'timeMin' | 'label'>;

export function saveManualReference(storage: KeyValueStorage, ref: ManualReference | null): void {
  if (ref) storage.setItem(REFERENCE_KEY, JSON.stringify(ref));
  else storage.removeItem(REFERENCE_KEY);
}

export function loadManualReference(storage: KeyValueStorage): ManualReference | null {
  const v = readJson(storage, REFERENCE_KEY) as Partial<ManualReference> | null;
  return v && typeof v.distanceM === 'number' && typeof v.timeMin === 'number' && v.distanceM > 0 && v.timeMin > 0 && typeof v.label === 'string'
    ? { distanceM: v.distanceM, timeMin: v.timeMin, label: v.label } : null;
}

export function resetAll(storage: KeyValueStorage): void {
  storage.removeItem(REFERENCE_KEY);
  storage.removeItem(DATA_KEY);
  storage.removeItem(SETTINGS_KEY);
  storage.removeItem(STATE_KEY);
}
