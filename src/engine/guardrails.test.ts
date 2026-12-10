import { describe, expect, it } from 'vitest';
import { checkPlan } from './guardrails';
import { buildPlan, type Plan, type PlannedSession, type Week } from './plan';
import { proposeGoal } from './goal';
import { current } from './test-helpers';
import type { DistanceId, Questionnaire } from './types';

/* ---------- Plans écrits à la main pour vérifier que chaque garde-fou détecte sa violation ---------- */

const E: [number, number] = [6, 6]; // 6:00/km : 1 km = 6 min
const run = (day: number, km: number, type: PlannedSession['type'] = 'easy', hardShare = 0): PlannedSession => ({
  id: 'd' + day, date: '', day, type, title: type, short: type, km, min: km * 6,
  blocks: [
    { kind: 'E', dur: km * 6 * (1 - hardShare), label: '', pace: E },
    ...(hardShare ? [{ kind: 'T' as const, dur: km * 6 * hardShare, label: '', pace: 6 }] : []),
  ],
});
const rest = (day: number): PlannedSession => ({ id: 'd' + day, date: '', day, type: 'rest', title: 'Repos', short: 'Repos', blocks: [], km: 0, min: 0 });

/** Semaine type : qualité mardi (10 % d'intensité sur la semaine), footings, sortie longue dimanche. */
function week(index: number, km: number, opts: { recovery?: boolean; taper?: boolean; sessions?: PlannedSession[] } = {}): Week {
  const sessions = opts.sessions ?? [
    rest(0), run(1, km * 0.3, 'quality', 1 / 3), rest(2), run(3, km * 0.2), rest(4), run(5, km * 0.2), run(6, km * 0.3, 'long'),
  ];
  return { index, phase: 'base', km, plannedKm: km, recovery: !!opts.recovery, taper: !!opts.taper, vdot: 45, sessions };
}
const plan = (startKm: number, weeks: Week[], longestRunKm = 100): Plan => ({
  phases: [], weeks, current: { weekKm: startKm, longestRunKm }, createdAt: '',
  goal: { distance: '10k', distanceM: 10000, weeks: weeks.length, vdotTarget: 46, time: 45, now: 47, ambition: 'propose' },
});
const rules = (p: Plan) => checkPlan(p).map(v => v.rule);

describe('checkPlan détecte chaque violation', () => {
  it('un plan sain ne déclenche rien', () => {
    expect(checkPlan(plan(30, [week(0, 32), week(1, 35), week(2, 38), week(3, 30, { recovery: true }), week(4, 40)]))).toEqual([]);
  });

  it('garde-fou 1 : plus de 10 % d’une semaine de charge à la suivante', () => {
    expect(rules(plan(30, [week(0, 32), week(1, 36)]))).toEqual(['volume+10%']);
  });

  it('garde-fou 1 : la première semaine compte par rapport au volume actuel du coureur', () => {
    expect(rules(plan(30, [week(0, 34)]))).toEqual(['volume+10%']);
  });

  it('garde-fou 1 : la semaine qui suit une semaine allégée se compare à la dernière semaine de charge', () => {
    expect(rules(plan(30, [week(0, 32), week(1, 28, { recovery: true }), week(2, 35)]))).toEqual([]);
  });

  it('garde-fou 2 : quatre semaines de charge d’affilée', () => {
    expect(rules(plan(30, [week(0, 30), week(1, 31), week(2, 32), week(3, 33)]))).toEqual(['semaine-allegee']);
  });

  it('garde-fou 2 : une semaine allégée qui n’allège pas', () => {
    expect(rules(plan(30, [week(0, 30), week(1, 31), week(2, 32), week(3, 31, { recovery: true })]))).toEqual(['semaine-allegee']);
  });

  it('garde-fou 3 : deux séances intenses deux jours de suite', () => {
    const s = [rest(0), run(1, 8, 'quality', 0.1), run(2, 8, 'quality', 0.1), rest(3), run(4, 6), rest(5), run(6, 10, 'long')];
    expect(rules(plan(30, [week(0, 32, { sessions: s })]))).toEqual(['intenses-d-affilee']);
  });

  it('garde-fou 3 : vaut aussi d’une semaine à l’autre (dimanche puis lundi)', () => {
    const w0 = [rest(0), run(1, 6), rest(2), run(3, 6), rest(4), run(5, 10, 'long'), run(6, 8, 'quality', 0.1)];
    const w1 = [run(0, 8, 'quality', 0.1), rest(1), run(2, 6), rest(3), run(4, 6), rest(5), run(6, 10, 'long')];
    expect(rules(plan(30, [week(0, 30, { sessions: w0 }), week(1, 30, { sessions: w1 })]))).toEqual(['intenses-d-affilee']);
  });

  it('garde-fou 6 : une sortie de plus de 10 % au-dessus de la plus longue des 30 derniers jours', () => {
    const w0 = [rest(0), run(1, 8, 'quality', 0.1), rest(2), run(3, 6), rest(4), run(5, 6), run(6, 10, 'long')];
    const w1 = [rest(0), run(1, 8, 'quality', 0.1), rest(2), run(3, 6), rest(4), run(5, 5), run(6, 12, 'long')];
    expect(rules(plan(30, [week(0, 30, { sessions: w0 }), week(1, 31, { sessions: w1 })], 10))).toEqual(['sortie+10%']);
  });

  it('garde-fou 6 : au départ, se compare à la plus longue sortie récente du coureur', () => {
    const w0 = [rest(0), run(1, 8, 'quality', 0.1), rest(2), run(3, 6), rest(4), run(5, 6), run(6, 10, 'long')];
    expect(rules(plan(30, [week(0, 30, { sessions: w0 })], 9))).toEqual(['sortie+10%']);
    expect(rules(plan(30, [week(0, 30, { sessions: w0 })], 9.1))).toEqual([]);
  });

  it('garde-fou 6 : la course de l’objectif n’est pas comptée', () => {
    const s = [rest(0), run(1, 6), rest(2), run(3, 6), rest(4), rest(5), run(6, 21, 'race', 1)];
    expect(rules(plan(30, [week(0, 32), week(1, 22, { taper: true, sessions: s })], 12))).toEqual([]);
  });

  it('80/20 : plus de 20 % du temps de la semaine au-dessus de l’allure facile', () => {
    const s = [rest(0), run(1, 10, 'quality', 0.8), rest(2), run(3, 6), rest(4), run(5, 6), run(6, 10, 'long')];
    expect(rules(plan(30, [week(0, 32, { sessions: s })]))).toEqual(['80/20']);
  });

  it('80/20 : la semaine de course n’est pas comptée (la course est l’objectif)', () => {
    const s = [rest(0), run(1, 6), rest(2), run(3, 6), rest(4), rest(5), run(6, 10, 'race', 1)];
    expect(rules(plan(30, [week(0, 32), week(1, 22, { taper: true, sessions: s })]))).toEqual([]);
  });
});

/* ---------- Tous les plans générés respectent les garde-fous ---------- */

const DAY_SETS: Record<number, number[][]> = {
  3: [[1, 3, 6], [0, 2, 5], [1, 4, 6], [4, 5, 6]],
  4: [[1, 3, 4, 6], [0, 2, 4, 6], [1, 2, 4, 6], [3, 4, 5, 6]],
  5: [[0, 1, 3, 4, 6], [1, 2, 3, 5, 6]],
  6: [[0, 1, 2, 3, 4, 6], [0, 1, 2, 4, 5, 6]],
};
const cases: [DistanceId, Questionnaire, number, number][] = [];
for (const distance of ['5k', '10k', 'semi', 'marathon'] as const)
  for (const freq of [3, 4, 5, 6])
    for (const days of DAY_SETS[freq]!)
      for (const longDay of [days.at(-1)!, days[0]!])
        for (const weeks of [8, 12, 16, 20])
          for (const startKm of [15, 25, 40, 60])
            cases.push([distance, { distance, experience: '3-5', freq, days, longDay, maxMin: 100 }, weeks, startKm]);

describe('Plans générés', () => {
  it(`respectent les garde-fous dans ${cases.length} configurations`, () => {
    const failures: string[] = [];
    for (const [distance, q, weeks, startKm] of cases) {
      const p = buildPlan(q, proposeGoal(q, 45, weeks), 45, current(startKm), new Date(2026, 11, 9));
      for (const v of checkPlan(p)) failures.push(`${distance} ${weeks} sem. ${startKm} km jours ${q.days} SL ${q.longDay} : ${v.message}`);
    }
    expect(failures.slice(0, 10)).toEqual([]);
  });
});
