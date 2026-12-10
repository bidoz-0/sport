import 'server-only';
import { cache } from 'react';
import { toIso } from '@/engine';
import { createCoachState, DEMO_QUESTIONNAIRE, type CoachState } from '../coach/state';
import { readConfig, type Config } from '../config';
import { simulatedRunner } from '../data/simulated';
import type { RunnerData } from '../data/types';
import { chooseStore, type CoachStore } from '../store/store';
import { localToday } from '../today';

export interface CoachContext {
  config: Config;
  store: CoachStore;
  data: RunnerData;
  state: CoachState;
  today: Date;
  todayIso: string;
}

/** Données du coureur. Tant que la lecture intervals.icu n'est pas codée, c'est le coureur fictif, affiché comme tel. */
function loadRunnerData(_config: Config, today: Date): RunnerData {
  return simulatedRunner(today);
}

/** Tout ce dont un écran a besoin, calculé une fois par requête. Crée le plan du coureur fictif au premier passage. */
export const getCoach = cache(async (): Promise<CoachContext> => {
  const config = readConfig();
  const today = localToday(new Date(), process.env.APP_TIMEZONE || 'Europe/Paris');
  const store = chooseStore(config);
  const data = loadRunnerData(config, today);
  let state = await store.load();
  if (!state) {
    const made = createCoachState(DEMO_QUESTIONNAIRE, data, today);
    if (!made.ok) throw new Error('Plan refusé par les garde-fous : ' + made.violations.map(v => v.message).join(' ; '));
    state = made.state;
    await store.save(state);
  }
  return { config, store, data, state, today, todayIso: toIso(today) };
});
