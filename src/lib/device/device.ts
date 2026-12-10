/* Tout ce que l'appli garde, sur le téléphone seulement (localStorage) : réglages, clés et plan.
   Rien ne part vers un serveur à nous : il n'y en a pas. */
import type { CoachState } from '../coach/state';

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

export function resetAll(storage: KeyValueStorage): void {
  storage.removeItem(SETTINGS_KEY);
  storage.removeItem(STATE_KEY);
}
