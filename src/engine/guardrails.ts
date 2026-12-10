/* Garde-fous du plan (SPEC.md §3.8, règles 1 à 3) et répartition 80/20.
   Les règles 4 et 5 portent sur la séance du jour : voir readiness.ts et adapt.ts. */
import type { Plan, PlannedSession, Week } from './plan';
import { hardMin, isIntense } from './sessions';

export type PlanRule = 'volume+10%' | 'semaine-allegee' | 'intenses-d-affilee' | 'sortie+10%' | '80/20';

export interface Violation {
  rule: PlanRule;
  /** Index de la semaine concernée. */
  week: number;
  message: string;
}

/** +10 % de volume au plus d'une semaine de charge à la suivante. */
export const MAX_VOLUME_INCREASE = 1.1;
/** Pas plus de 3 semaines de charge d'affilée : une semaine allégée toutes les 3 à 4 semaines. */
export const MAX_LOAD_WEEKS_IN_A_ROW = 3;
/** Une sortie fait au plus +10 % de la plus longue des 30 derniers jours (Frandsen et al., BJSM 2025). */
export const MAX_SESSION_INCREASE = 1.1;
export const LONGEST_RUN_WINDOW_DAYS = 30;
/** Une semaine allégée fait au plus 90 % de la dernière semaine de charge. */
export const MAX_RECOVERY_SHARE = 0.9;
/** Au plus 20 % du temps de course au-dessus de l'allure facile. */
export const MAX_HARD_SHARE = 0.2;

const isLoadWeek = (w: Week) => !w.recovery && !w.taper;
/** Volume d'entraînement de la semaine, course de l'objectif exclue. */
export const trainingKm = (w: Week) => w.sessions.reduce((a, s) => a + (s.type === 'race' ? 0 : s.km), 0);
const containsRace = (w: Week) => w.sessions.some(s => s.type === 'race');

export function hardShare(sessions: PlannedSession[]): number {
  const tot = sessions.reduce((a, s) => a + s.min, 0);
  return tot ? sessions.reduce((a, s) => a + hardMin(s), 0) / tot : 0;
}

const km1 = (x: number) => x.toFixed(1).replace('.', ',');

export function checkPlan(plan: Plan): Violation[] {
  const out: Violation[] = [];
  let lastLoadKm = plan.current.weekKm;
  let loadRun = 0;

  for (const w of plan.weeks) {
    const km = trainingKm(w);
    if (isLoadWeek(w)) {
      if (km > lastLoadKm * MAX_VOLUME_INCREASE + 1e-9)
        out.push({ rule: 'volume+10%', week: w.index, message: `semaine ${w.index + 1} : ${km1(km)} km après ${km1(lastLoadKm)} km (+${Math.round((km / lastLoadKm - 1) * 100)} %)` });
      lastLoadKm = km;
      if (++loadRun > MAX_LOAD_WEEKS_IN_A_ROW)
        out.push({ rule: 'semaine-allegee', week: w.index, message: `semaine ${w.index + 1} : ${loadRun} semaines de charge d’affilée` });
    } else {
      loadRun = 0;
      const max = w.recovery ? lastLoadKm * MAX_RECOVERY_SHARE : lastLoadKm;
      if (km > max + 1e-9)
        out.push({ rule: 'semaine-allegee', week: w.index, message: `semaine ${w.index + 1} : semaine ${w.recovery ? 'allégée' : 'd’affûtage'} à ${km1(km)} km pour ${km1(lastLoadKm)} km la semaine de charge` });
    }
    if (!containsRace(w) && hardShare(w.sessions) > MAX_HARD_SHARE + 1e-9)
      out.push({ rule: '80/20', week: w.index, message: `semaine ${w.index + 1} : ${Math.round(hardShare(w.sessions) * 100)} % du temps en intensité` });
  }

  const days = plan.weeks.flatMap(w => w.sessions);
  for (let i = 0; i < days.length; i++) {
    const s = days[i]!;
    if (s.type === 'race' || s.type === 'rest') continue;
    const window = days.slice(Math.max(0, i - LONGEST_RUN_WINDOW_DAYS), i).filter(d => d.type !== 'race').map(d => d.km);
    const longest = Math.max(...window, i < LONGEST_RUN_WINDOW_DAYS ? plan.current.longestRunKm : 0);
    if (s.km > longest * MAX_SESSION_INCREASE + 1e-9)
      out.push({ rule: 'sortie+10%', week: Math.floor(i / 7), message: `${s.date || 'jour ' + i} : ${s.title} de ${km1(s.km)} km, la plus longue sortie des 30 jours précédents faisait ${km1(longest)} km` });
  }
  for (let i = 1; i < days.length; i++) {
    if (isIntense(days[i - 1]) && isIntense(days[i]))
      out.push({ rule: 'intenses-d-affilee', week: Math.floor(i / 7), message: `${days[i - 1]!.date || 'jour ' + (i - 1)} et ${days[i]!.date || 'jour ' + i} : deux séances intenses d’affilée (${days[i - 1]!.title}, ${days[i]!.title})` });
  }
  return out;
}
