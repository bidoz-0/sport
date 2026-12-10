import { describe, expect, it } from 'vitest';
import { checkPlan } from '@/engine';
import { simulatedRunner } from '../data/simulated';
import { DEMO_QUESTIONNAIRE, createCoachState } from './state';

const TODAY = new Date(2026, 11, 10); // jeudi

describe('création du plan du coureur', () => {
  const data = simulatedRunner(TODAY);
  const r = createCoachState(DEMO_QUESTIONNAIRE, data, TODAY);

  it('construit objectif et plan à partir des données', () => {
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.state.goal.distance).toBe('10k');
    expect(r.state.plan.weeks).toHaveLength(r.state.goal.weeks);
    expect(r.state.plan.weeks[0]!.sessions[0]!.date).toBe('2026-12-07');
  });

  it('le plan rendu respecte tous les garde-fous', () => {
    if (!r.ok) throw new Error('plan refusé');
    expect(checkPlan(r.state.plan)).toEqual([]);
  });

  it('garde la trace que le plan vient de données simulées', () => {
    if (!r.ok) throw new Error('plan refusé');
    expect(r.state.simulated).toBe(true);
  });

  it('l’ambition change le temps visé', () => {
    const prudent = createCoachState(DEMO_QUESTIONNAIRE, data, TODAY, 'prudent');
    const ambitieux = createCoachState(DEMO_QUESTIONNAIRE, data, TODAY, 'ambitieux');
    if (!prudent.ok || !ambitieux.ok) throw new Error('plan refusé');
    expect(ambitieux.state.goal.time).toBeLessThan(prudent.state.goal.time);
  });
});
