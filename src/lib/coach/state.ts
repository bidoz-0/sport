/* État du coach : ce que l'appli garde du coureur (stocké sur le téléphone). */
import { buildPlan, checkPlan, proposeGoal, toIso, type Ambition, type Goal, type Plan, type Questionnaire, type Violation } from '@/engine';
import type { RunnerData } from '../data/types';
import { startingPoint } from './start';

export interface CoachState {
  version: 1;
  questionnaire: Questionnaire;
  ambition: Ambition;
  goal: Goal;
  plan: Plan;
  /** Vrai si le plan a été construit sur les données du coureur fictif. */
  simulated: boolean;
  /** Vrai tant que le plan vient du questionnaire de démonstration (le coureur n'a pas encore répondu). Absent des anciens plans : provisoires. */
  provisional?: boolean;
  /** Jours où le coureur a signalé une douleur (garde-fou 4). */
  painDates?: string[];
  createdAt: string;
}

/** Réponses du coureur fictif, reprises du prototype. */
export const DEMO_QUESTIONNAIRE: Questionnaire = { distance: '10k', experience: '1-2', freq: 4, days: [1, 3, 5, 6], longDay: 6, maxMin: 100 };

export type CreateResult = { ok: true; state: CoachState } | { ok: false; violations: Violation[] };

/** Objectif puis plan. Un plan qui enfreint un garde-fou n'est jamais rendu : les garde-fous gagnent toujours. */
export function createCoachState(q: Questionnaire, data: RunnerData, today: Date, ambition: Ambition = 'propose', weeks?: number): CreateResult {
  const start = startingPoint(data, today);
  const goal = proposeGoal(q, start.vdot, weeks, ambition);
  const plan = buildPlan(q, goal, start.vdot, start.current, today);
  const violations = checkPlan(plan);
  if (violations.length) return { ok: false, violations };
  return { ok: true, state: { version: 1, questionnaire: q, ambition, goal, plan, simulated: data.simulated, provisional: q === DEMO_QUESTIONNAIRE, createdAt: toIso(today) } };
}
