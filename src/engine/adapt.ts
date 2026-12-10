/* Adaptation de la séance du jour (garde-fous 4 et 5) et déplacement d'une séance (garde-fou 3). */
import type { Plan, PlannedSession } from './plan';
import type { Readiness } from './readiness';
import { SESSIONS, isIntense, sessionKm, sessionMin, type Session } from './sessions';
import type { TrainingPaces } from './vdot';

export interface Adaptation {
  before: PlannedSession;
  after: PlannedSession;
  reason: string;
}

const replaced = (s: PlannedSession, by: Session): PlannedSession => {
  const { key: _key, ...rest } = s;
  return { ...rest, ...by, km: sessionKm(by), min: sessionMin(by), adapted: true };
};

/** Rend la séance adaptée à la forme du jour, ou null si elle ne change pas. La course ne change jamais d'elle-même. */
export function adaptSession(s: PlannedSession, r: Readiness, p: TrainingPaces): Adaptation | null {
  if (s.type === 'rest' || s.type === 'race' || r.verdict === 'pret') return null;

  if (r.verdict === 'repos') {
    const after = replaced(s, { type: 'rest', title: 'Repos', short: 'Repos', blocks: [] });
    const extra = r.cause === 'douleur' ? '' : ' Si tu as envie de bouger : 20 à 30 min de marche ou de vélo tranquille.';
    return { before: s, after, reason: r.reason + extra };
  }
  // Prudence : plus aucune minute au-dessus de l'allure facile.
  if (s.type === 'quality') return { before: s, after: replaced(s, SESSIONS.easy(p, s.km * 0.85)), reason: r.reason };
  if (s.type === 'long')
    return { before: s, after: replaced(s, SESSIONS.long(p, s.km * 0.75, 'base')), reason: r.reason + ' Sortie longue raccourcie de 25 %.' };
  if (s.blocks.some(b => b.kind !== 'E' && b.kind !== 'REC'))
    return { before: s, after: replaced(s, SESSIONS.easy(p, s.km)), reason: r.reason + ' Lignes droites retirées.' };
  return null;
}

export type MoveCheck = { ok: true } | { ok: false; why: string };

/** Peut-on déplacer la séance du jour fromDay au jour toDay de la même semaine ? */
export function canMove(plan: Plan, weekIndex: number, fromDay: number, toDay: number): MoveCheck {
  const week = plan.weeks[weekIndex]!;
  const s = week.sessions[fromDay]!;
  const target = week.sessions[toDay]!;
  if (s.type === 'race') return { ok: false, why: 'La course ne se déplace pas.' };
  if (target.type !== 'rest') return { ok: false, why: 'Il y a déjà « ' + target.title + ' » ce jour-là.' };
  if (isIntense(s)) {
    // Garde-fou 3, y compris avec le dimanche d'avant et le lundi d'après.
    const all = plan.weeks.flatMap(w => w.sessions);
    const at = weekIndex * 7 + toDay;
    for (const n of [at - 1, at + 1]) {
      if (n === weekIndex * 7 + fromDay) continue;
      const neighbour = all[n];
      if (isIntense(neighbour))
        return { ok: false, why: 'Deux séances intenses d’affilée : ' + s.title + ' collerait à ' + neighbour!.title + '.' };
    }
  }
  return { ok: true };
}
