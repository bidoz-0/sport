/* Écran Aujourd'hui : séance prévue, forme du jour et adaptation éventuelle (garde-fous 4 et 5). */
import { adaptSession, readiness, trainingPaces, type Adaptation, type DayMetrics, type Plan, type PlannedSession, type Readiness, type TrainingPaces, type Week } from '@/engine';

export interface TodayView {
  week: Week | null;
  /** Séance prévue au plan. */
  planned: PlannedSession | null;
  /** Séance à faire : la prévue, ou l'adaptée. */
  session: PlannedSession | null;
  adaptation: Adaptation | null;
  readiness: Readiness;
  paces: TrainingPaces;
}

/** days : historique jusqu'à aujourd'hui inclus (le dernier jour est aujourd'hui). */
/** pain : le coureur a signalé une douleur aujourd'hui (garde-fou 4). */
export function todayView(plan: Plan, days: DayMetrics[], todayIso: string, pain = false): TodayView {
  const week = plan.weeks.find(w => w.sessions.some(s => s.date === todayIso)) ?? null;
  const planned = week?.sessions.find(s => s.date === todayIso) ?? null;
  const r = readiness(pain ? [...days.slice(0, -1), { ...days.at(-1)!, pain: true }] : days);
  const paces = trainingPaces(week?.vdot ?? plan.weeks[0]!.vdot);
  const adaptation = planned ? adaptSession(planned, r, paces) : null;
  return { week, planned, session: adaptation ? adaptation.after : planned, adaptation, readiness: r, paces };
}
