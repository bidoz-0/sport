import { describe, expect, it } from 'vitest';
import { adaptSession, canMove } from './adapt';
import { buildPlan, type Plan } from './plan';
import { proposeGoal } from './goal';
import { hardMin } from './sessions';
import { trainingPaces } from './vdot';
import { current } from './test-helpers';
import type { Readiness } from './readiness';
import type { Questionnaire } from './types';

const q: Questionnaire = { distance: '10k', experience: '3-5', freq: 4, days: [1, 3, 4, 6], longDay: 6, maxMin: 100 };
const plan: Plan = buildPlan(q, proposeGoal(q, 45), 45, current(30), new Date(2026, 11, 9));
const p = trainingPaces(45);
const week5 = plan.weeks[5]!; // développement : seuil mardi, fractionné jeudi, sortie longue dimanche
const quality = week5.sessions.find(s => s.type === 'quality')!;
const long = week5.sessions.find(s => s.type === 'long')!;
const easy = week5.sessions.find(s => s.type === 'easy')!;
const race = plan.weeks.at(-1)!.sessions.find(s => s.type === 'race')!;

const r = (verdict: Readiness['verdict'], cause?: Readiness['cause']): Readiness => ({
  verdict, cause, reason: 'Raison.', hrv: 50, hrvMean: 60, hrvZ: -2.5, hrvRollingZ: -1, sleep: 7, sleep7: 7, ratio: 1, rhr: 50,
});

describe('Adaptation de la séance du jour', () => {
  it('prêt : la séance ne change pas', () => {
    expect(adaptSession(quality, r('pret'), p)).toBeNull();
  });

  it('garde-fou 5 : repos remplace n’importe quelle séance par du repos, en gardant la séance d’avant', () => {
    for (const s of [quality, long, easy]) {
      const a = adaptSession(s, r('repos', 'hrv'), p)!;
      expect(a.after.type).toBe('rest');
      expect(a.after.km).toBe(0);
      expect(a.before).toBe(s);
      expect(a.after.date).toBe(s.date);
    }
  });

  it('garde-fou 4 : après une douleur, pas de conseil de marche ou de vélo', () => {
    expect(adaptSession(easy, r('repos', 'douleur'), p)!.reason).not.toMatch(/vélo/);
    expect(adaptSession(easy, r('repos', 'sommeil'), p)!.reason).toMatch(/vélo/);
  });

  it('garde-fou 5 : prudence change la qualité en footing facile, sans aucune minute d’intensité', () => {
    const a = adaptSession(quality, r('prudence', 'hrv'), p)!;
    expect(a.after.type).toBe('easy');
    expect(hardMin(a.after)).toBe(0);
    expect(a.after.km).toBeLessThan(quality.km);
  });

  it('prudence raccourcit la sortie longue d’un quart et retire tout bloc rapide', () => {
    const a = adaptSession(long, r('prudence', 'hrv'), p)!;
    expect(a.after.type).toBe('long');
    expect(a.after.km).toBeLessThanOrEqual(long.km * 0.75 + 1e-9);
    expect(hardMin(a.after)).toBe(0);
  });

  it('prudence retire les lignes droites d’un footing', () => {
    const strides = plan.weeks[0]!.sessions.find(s => s.title === 'Footing + lignes droites')!;
    const a = adaptSession(strides, r('prudence', 'sommeil'), p)!;
    expect(hardMin(a.after)).toBe(0);
  });

  it('la course n’est jamais modifiée automatiquement', () => {
    expect(adaptSession(race, r('repos', 'hrv'), p)).toBeNull();
  });
});

describe('Déplacement d’une séance (garde-fou 3)', () => {
  const day = (type: string) => week5.sessions.find(s => s.type === type)!.day;
  const restDays = week5.sessions.filter(s => s.type === 'rest').map(s => s.day);

  it('refuse un jour déjà occupé', () => {
    const res = canMove(plan, 5, day('quality'), day('long'));
    expect(res.ok).toBe(false);
  });

  it('refuse de coller deux séances intenses', () => {
    const qDays = week5.sessions.filter(s => s.type === 'quality').map(s => s.day);
    const target = restDays.find(d => qDays.some(x => x !== qDays[0] && Math.abs(x - d) === 1))!;
    const res = canMove(plan, 5, qDays[0]!, target);
    expect(res).toEqual({ ok: false, why: expect.stringMatching(/intenses/) });
  });

  it('accepte un footing sur un jour de repos', () => {
    expect(canMove(plan, 5, day('easy'), restDays[0]!)).toEqual({ ok: true });
  });

  it('vérifie aussi la semaine d’à côté : pas de qualité le lundi après une séance intense le dimanche', () => {
    const custom: Plan = JSON.parse(JSON.stringify(plan));
    const w = custom.weeks[5]!;
    const qDay = w.sessions.find(s => s.type === 'quality')!.day;
    // la séance de qualité de la semaine 4 est mise au dimanche ; on tente de mettre celle de la semaine 5 au lundi
    const prev = custom.weeks[4]!;
    prev.sessions[6] = { ...prev.sessions.find(s => s.type === 'quality')!, day: 6 };
    w.sessions[0] = { ...w.sessions[0]!, type: 'rest' };
    expect(canMove(custom, 5, qDay, 0).ok).toBe(false);
  });

  it('la course ne se déplace pas', () => {
    const last = plan.weeks.length - 1;
    expect(canMove(plan, last, 6, 2).ok).toBe(false);
  });
});
