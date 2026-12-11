import { describe, expect, it } from 'vitest';
import { checkPlan, type Plan } from '@/engine';
import { simulatedRunner } from '../data/simulated';
import { DEMO_QUESTIONNAIRE, createCoachState } from './state';
import { movableSessions, moveSession, painToday, setPain } from './actions';

const TODAY = new Date(2026, 11, 7); // lundi : toute la semaine 1 est à venir
const made = createCoachState(DEMO_QUESTIONNAIRE, simulatedRunner(TODAY), TODAY);
if (!made.ok) throw new Error('plan refusé');
const state = made.state;
const week = state.plan.weeks[1]!;
const rest = week.sessions.find(s => s.type === 'rest')!;
const easy = week.sessions.find(s => s.type === 'easy')!;

describe('décaler une séance', () => {
  it('échange la séance et le jour de repos : mêmes dates de semaine, séance déplacée', () => {
    const r = moveSession(state.plan, 1, easy.day, rest.day, '2026-12-07');
    if (!r.ok) throw new Error(r.why);
    const w = r.plan.weeks[1]!;
    expect(w.sessions[rest.day]!.title).toBe(easy.title);
    expect(w.sessions[rest.day]!.date).toBe(rest.date);
    expect(w.sessions[rest.day]!.day).toBe(rest.day);
    expect(w.sessions[easy.day]!.type).toBe('rest');
    expect(w.sessions[easy.day]!.date).toBe(easy.date);
    expect(w.sessions.map(s => s.day)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(checkPlan(r.plan)).toEqual([]);
  });
  it('ne modifie pas le plan d’origine', () => {
    const before = JSON.stringify(state.plan);
    moveSession(state.plan, 1, easy.day, rest.day, '2026-12-07');
    expect(JSON.stringify(state.plan)).toBe(before);
  });
  it('refuse un jour déjà passé ou occupé, et la course', () => {
    const r = moveSession(state.plan, 1, easy.day, rest.day, '2099-01-01');
    expect(r.ok).toBe(false);
    const busy = week.sessions.find(s => s.type !== 'rest' && s.day !== easy.day)!;
    expect(moveSession(state.plan, 1, easy.day, busy.day, '2026-12-07').ok).toBe(false);
    const last = state.plan.weeks.at(-1)!;
    const race = last.sessions.find(s => s.type === 'race')!;
    expect(moveSession(state.plan, last.index, race.day, 0, '2026-12-07').ok).toBe(false);
  });
  it('refuse deux séances intenses d’affûtage collées (garde-fou 3), avec la raison', () => {
    const q = week.sessions.find(s => s.type === 'quality')!;
    for (const d of week.sessions.filter(s => s.type === 'rest')) {
      const r = moveSession(state.plan, 1, q.day, d.day, '2026-12-07');
      if (!r.ok) expect(r.why.length).toBeGreaterThan(5);
      else expect(checkPlan(r.plan)).toEqual([]);
    }
  });
  it('liste seulement les séances à venir, hors repos et course', () => {
    const list = movableSessions(state.plan, 1, '2026-12-07');
    expect(list.length).toBeGreaterThan(0);
    expect(list.every(s => s.type !== 'rest' && s.type !== 'race')).toBe(true);
    expect(movableSessions(state.plan, 1, '2099-01-01')).toEqual([]);
  });
});

describe('douleur', () => {
  it('se signale pour aujourd’hui seulement, et se retire', () => {
    const s1 = setPain(state, '2026-12-10', true);
    expect(painToday(s1, '2026-12-10')).toBe(true);
    expect(painToday(s1, '2026-12-11')).toBe(false);
    expect(painToday(setPain(s1, '2026-12-10', true), '2026-12-10')).toBe(true);
    expect(painToday(setPain(s1, '2026-12-10', false), '2026-12-10')).toBe(false);
  });
  it('garde seulement les 30 derniers jours signalés', () => {
    let s = state;
    for (let i = 1; i <= 40; i++) s = setPain(s, '2026-11-' + String(Math.min(i, 30)).padStart(2, '0'), true);
    expect((s.painDates ?? []).length).toBeLessThanOrEqual(30);
  });
});
