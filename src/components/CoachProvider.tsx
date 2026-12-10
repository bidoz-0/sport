'use client';
/* Tout l'état de l'appli vit ici, dans le téléphone : réglages, plan, données de la montre (lues dans intervals.icu à l'ouverture). */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { toIso } from '@/engine';
import { createCoachState, DEMO_QUESTIONNAIRE, type CoachState } from '@/lib/coach/state';
import { fetchRunnerData } from '@/lib/data/intervals';
import { simulatedRunner } from '@/lib/data/simulated';
import type { RunnerData } from '@/lib/data/types';
import { loadSettings, loadState, resetAll, saveSettings, saveState, type Settings } from '@/lib/device/device';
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
  updateSettings(s: Settings): void;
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
  const today = useMemo(() => localToday(new Date(), Intl.DateTimeFormat().resolvedOptions().timeZone), []);
  const settingsRef = useRef<Settings | null>(null);

  const load = useCallback(async (s: Settings) => {
    setSyncing(true);
    let d: RunnerData;
    try {
      d = hasKeys(s) ? await fetchRunnerData(s, today) : simulatedRunner(today);
      setSyncError(null);
    } catch (e) {
      d = simulatedRunner(today);
      setSyncError(e instanceof Error ? e.message : 'Lecture impossible.');
    }
    setData(d);
    // Un plan bâti sur le coureur fictif n'a plus de sens dès que les vraies données arrivent : on le refait.
    let st = loadState(localStorage);
    if (!st || (st.simulated && !d.simulated)) {
      const made = createCoachState(DEMO_QUESTIONNAIRE, d, today);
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
  }, [today]);

  useEffect(() => {
    const s = loadSettings(localStorage);
    settingsRef.current = s;
    setSettings(s);
    void load(s);
    const onVisible = () => {
      if (document.visibilityState === 'visible' && settingsRef.current && hasKeys(settingsRef.current)) void load(settingsRef.current);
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
      sync: () => load(settings),
      updateSettings(s) {
        saveSettings(localStorage, s);
        const clean = loadSettings(localStorage);
        settingsRef.current = clean;
        setSettings(clean);
        void load(clean);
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
