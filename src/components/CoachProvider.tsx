'use client';
/* Tout l'état de l'appli vit ici, dans le téléphone : réglages, plan, données de la montre (lues dans intervals.icu à l'ouverture). */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { toIso, type Ambition, type Questionnaire } from '@/engine';
import { moveSession, painToday, setPain } from '@/lib/coach/actions';
import { createCoachState, DEMO_QUESTIONNAIRE, type CoachState } from '@/lib/coach/state';
import { fetchRunnerData } from '@/lib/data/intervals';
import { simulatedRunner } from '@/lib/data/simulated';
import type { RunnerData } from '@/lib/data/types';
import { loadManualReference, loadRunnerCache, saveManualReference, type ManualReference, loadSettings, loadState, resetAll, saveRunnerCache, saveSettings, saveState, type Settings } from '@/lib/device/device';
import { localToday } from '@/lib/today';

export interface CoachContext {
  data: RunnerData;
  state: CoachState;
  today: Date;
  todayIso: string;
  settings: Settings;
  /** Message d'erreur de la dernière lecture d'intervals.icu (les données simulées prennent alors le relais). */
  syncError: string | null;
  syncing: boolean;
  sync(): Promise<void>;
  /** Enregistre, nettoie (espaces) et rend les réglages réellement gardés. */
  updateSettings(s: Settings): Settings;
  /** Performance saisie à la main (utile sans course de 3 km ou plus dans intervals.icu), puis relecture. */
  setManualReference(ref: ManualReference | null): void;
  manualReference: ManualReference | null;
  /** Crée le plan à partir des réponses du questionnaire. Rend un message d'erreur si les garde-fous le refusent. */
  createPlan(q: Questionnaire, ambition: Ambition, weeks: number): string | null;
  /** Douleur signalée aujourd'hui. */
  pain: boolean;
  setPain(pain: boolean): void;
  /** Décale une séance de la semaine. Rend la raison du refus, ou null si c'est fait. */
  moveSession(weekIndex: number, fromDay: number, toDay: number): string | null;
  rebuildPlan(): void;
  eraseAll(): void;
}

const Ctx = createContext<CoachContext | null>(null);

export function useCoach(): CoachContext {
  const c = useContext(Ctx);
  if (!c) throw new Error('useCoach hors du CoachProvider');
  return c;
}

const hasKeys = (s: Settings) => !!(s.intervalsKey && s.athleteId);

export function CoachProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [data, setData] = useState<RunnerData | null>(null);
  const [state, setState] = useState<CoachState | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [fatal, setFatal] = useState<string | null>(null);
  const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
  const [today, setToday] = useState(() => localToday(new Date(), zone()));
  const todayRef = useRef(today);
  const settingsRef = useRef<Settings | null>(null);
  /** Numéro de la dernière lecture lancée : une lecture plus ancienne qui finit après est jetée. */
  const lastLoad = useRef(0);

  const load = useCallback(async (s: Settings, day: Date = todayRef.current) => {
    const mine = ++lastLoad.current;
    const stale = () => mine !== lastLoad.current;
    setSyncing(true);
    let d: RunnerData;
    let error: string | null = null;
    try {
      d = hasKeys(s) ? await fetchRunnerData(s, day, fetch, loadManualReference(localStorage) ?? undefined) : simulatedRunner(day);
      if (!stale() && !d.simulated) saveRunnerCache(localStorage, d, new Date().toISOString());
    } catch (e) {
      d = simulatedRunner(day);
      error = e instanceof Error ? e.message : 'Lecture impossible.';
      // Un plan réel ne doit pas se lire avec les chiffres du coureur fictif : on reprend la dernière lecture réussie.
      const saved = loadState(localStorage);
      const cache = loadRunnerCache(localStorage);
      if (saved && !saved.simulated && cache) {
        d = cache.data;
        error += ' Données de la montre du ' + cache.fetchedAt.slice(0, 10).split('-').reverse().join('/') + ' (dernière lecture réussie).';
      }
    }
    if (stale()) return;
    setSyncError(error);
    setData(d);
    // Un plan bâti sur le coureur fictif n'a plus de sens dès que les vraies données arrivent : on le refait.
    let st = loadState(localStorage);
    if (!st || (st.simulated && !d.simulated)) {
      const made = createCoachState(st ? st.questionnaire : DEMO_QUESTIONNAIRE, d, day, st?.ambition, st && st.provisional === false ? st.goal.weeks : undefined);
      if (!made.ok) {
        setFatal('Plan refusé par les garde-fous : ' + made.violations.map(v => v.message).join(' ; '));
        setSyncing(false);
        return;
      }
      st = made.state;
      saveState(localStorage, st);
    }
    setState(st);
    setSyncing(false);
  }, []);

  useEffect(() => {
    const s = loadSettings(localStorage);
    settingsRef.current = s;
    setSettings(s);
    void load(s);
    const onVisible = () => {
      if (document.visibilityState !== 'visible' || !settingsRef.current) return;
      // La PWA peut rester ouverte en arrière-plan plusieurs jours : on recalcule la date au réveil.
      const now = localToday(new Date(), zone());
      const changed = toIso(now) !== toIso(todayRef.current);
      if (changed) {
        todayRef.current = now;
        setToday(now);
      }
      if (changed || hasKeys(settingsRef.current)) void load(settingsRef.current, now);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [load]);

  const value = useMemo<CoachContext | null>(() => {
    if (!settings || !data || !state) return null;
    return {
      data,
      state,
      today,
      todayIso: toIso(today),
      settings,
      syncError,
      syncing,
      sync: () => load(settings, todayRef.current),
      updateSettings(s) {
        saveSettings(localStorage, s);
        const clean = loadSettings(localStorage);
        settingsRef.current = clean;
        setSettings(clean);
        void load(clean);
        return clean;
      },
      manualReference: loadManualReference(localStorage),
      setManualReference(ref) {
        saveManualReference(localStorage, ref);
        void load(settings);
      },
      createPlan(q, ambition, weeks) {
        const made = createCoachState(q, data, today, ambition, weeks);
        if (!made.ok) return 'Plan refusé par les garde-fous : ' + made.violations.map(v => v.message).join(' ; ');
        saveState(localStorage, made.state);
        setState(made.state);
        return null;
      },
      pain: painToday(state, toIso(today)),
      setPain(pain) {
        const next = setPain(state, toIso(today), pain);
        saveState(localStorage, next);
        setState(next);
      },
      moveSession(weekIndex, fromDay, toDay) {
        const r = moveSession(state.plan, weekIndex, fromDay, toDay, toIso(today));
        if (!r.ok) return r.why;
        const next = { ...state, plan: r.plan };
        saveState(localStorage, next);
        setState(next);
        return null;
      },
      rebuildPlan() {
        const made = createCoachState(state.questionnaire ?? DEMO_QUESTIONNAIRE, data, today, state.ambition);
        if (!made.ok) return setFatal('Plan refusé par les garde-fous.');
        saveState(localStorage, made.state);
        setState(made.state);
      },
      eraseAll() {
        resetAll(localStorage);
        location.reload();
      },
    };
  }, [settings, data, state, today, syncError, syncing, load]);

  if (fatal)
    return (
      <main className="screen">
        <p className="notice"><b>Pas de plan.</b> {fatal} Les garde-fous gagnent : je préfère ne pas te donner de plan plutôt qu’un plan qui les enfreint.</p>
        <div className="actions">
          <button className="btn quiet" type="button" onClick={() => { saveSettings(localStorage, { ...loadSettings(localStorage), intervalsKey: '', athleteId: '' }); location.reload(); }}>
            Revenir au coureur fictif
          </button>
        </div>
      </main>
    );
  if (!value) return <main className="screen" aria-busy="true"><p className="pace-caption">Chargement…</p></main>;
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
