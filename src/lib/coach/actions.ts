/* Actions rapides du Coach : signaler une douleur, décaler une séance. Les garde-fous passent toujours avant. */
import { canMove, checkPlan, type Plan, type PlannedSession } from '@/engine';
import type { CoachState } from './state';

const KEPT_PAIN_DATES = 30;

export const painToday = (state: CoachState, todayIso: string) => !!state.painDates?.includes(todayIso);

/** Signale (ou retire) une douleur pour un jour. Ne garde que les dernières dates. */
export function setPain(state: CoachState, dateIso: string, pain: boolean): CoachState {
  const others = (state.painDates ?? []).filter(d => d !== dateIso);
  const painDates = (pain ? [...others, dateIso] : others).sort().slice(-KEPT_PAIN_DATES);
  return { ...state, painDates };
}

/** Séances de la semaine qu'on peut encore décaler : à venir (aujourd'hui compris), ni repos ni course. */
export function movableSessions(plan: Plan, weekIndex: number, todayIso: string): PlannedSession[] {
  return (plan.weeks[weekIndex]?.sessions ?? []).filter(s => s.type !== 'rest' && s.type !== 'race' && s.date >= todayIso);
}

export type MoveResult = { ok: true; plan: Plan } | { ok: false; why: string };

/** Déplace la séance du jour fromDay vers le jour de repos toDay de la même semaine. Rend un nouveau plan, ou la raison du refus. */
export function moveSession(plan: Plan, weekIndex: number, fromDay: number, toDay: number, todayIso: string): MoveResult {
  const week = plan.weeks[weekIndex];
  const from = week?.sessions[fromDay];
  const to = week?.sessions[toDay];
  if (!week || !from || !to) return { ok: false, why: 'Jour inconnu.' };
  if (to.date < todayIso) return { ok: false, why: 'Ce jour est déjà passé.' };
  if (from.date < todayIso) return { ok: false, why: 'Cette séance est déjà passée.' };
  const check = canMove(plan, weekIndex, fromDay, toDay);
  if (!check.ok) return check;
  const sessions = week.sessions.map(s => ({ ...s }));
  // Les créneaux gardent leur jour, leur date et leur identifiant ; seul le contenu change de place.
  const slot = (s: PlannedSession) => ({ id: s.id, date: s.date, day: s.day });
  sessions[toDay] = { ...from, ...slot(to), adapted: from.adapted };
  sessions[fromDay] = { ...to, ...slot(from) };
  const next: Plan = { ...plan, weeks: plan.weeks.map((w, i) => (i === weekIndex ? { ...w, sessions } : w)) };
  const violations = checkPlan(next);
  if (violations.length) return { ok: false, why: violations.map(v => v.message).join(' ; ') };
  return { ok: true, plan: next };
}
