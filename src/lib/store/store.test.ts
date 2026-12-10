import { describe, expect, it } from 'vitest';
import { readConfig } from '../config';
import { simulatedRunner } from '../data/simulated';
import { DEMO_QUESTIONNAIRE, createCoachState } from '../coach/state';
import { chooseStore, memoryStore } from './store';

describe('stockage de l’état du coach', () => {
  it('sans Supabase : stockage en mémoire, signalé comme non persistant', () => {
    const s = chooseStore(readConfig({}));
    expect(s.kind).toBe('memoire');
    expect(s.persistent).toBe(false);
  });

  it('avec Supabase configuré : stockage Supabase, persistant', () => {
    const s = chooseStore(readConfig({ SUPABASE_URL: 'https://abc.supabase.co', SUPABASE_SECRET_KEY: 'sb_secret_x' }));
    expect(s.kind).toBe('supabase');
    expect(s.persistent).toBe(true);
  });

  it('en mémoire : on relit ce qu’on a enregistré', async () => {
    const store = memoryStore();
    expect(await store.load()).toBeNull();
    const made = createCoachState(DEMO_QUESTIONNAIRE, simulatedRunner(new Date(2026, 11, 10)), new Date(2026, 11, 10));
    if (!made.ok) throw new Error('plan refusé');
    await store.save(made.state);
    expect(await store.load()).toEqual(made.state);
  });
});
