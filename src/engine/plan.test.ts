import { describe, expect, it } from 'vitest';
import { buildPlan, phasesFor } from './plan';
import { proposeGoal } from './goal';
import { trainingPaces } from './vdot';
import type { Questionnaire } from './types';

const START = new Date(2026, 11, 9); // un mercredi
const coureur: Questionnaire = { distance: '10k', experience: '3-5', freq: 4, days: [1, 3, 4, 6], longDay: 6, maxMin: 100 };
const plan10k = () => buildPlan(coureur, proposeGoal(coureur, 45), 45, 25, START);

describe('Phases', () => {
  it('enchaîne Base, Développement, Affûtage et couvre toutes les semaines', () => {
    for (const [weeks, distance] of [[8, '5k'], [12, '10k'], [14, 'semi'], [18, 'marathon']] as const) {
      const ph = phasesFor(weeks, distance);
      expect(ph.map(p => p.id)).toEqual(['base', 'dev', 'taper']);
      expect(ph.reduce((a, p) => a + p.weeks, 0)).toBe(weeks);
    }
  });
  it('affûte 2 semaines pour semi et marathon, 1 semaine pour 5 et 10 km', () => {
    expect(phasesFor(14, 'semi').at(-1)!.weeks).toBe(2);
    expect(phasesFor(18, 'marathon').at(-1)!.weeks).toBe(2);
    expect(phasesFor(12, '10k').at(-1)!.weeks).toBe(1);
  });
});

describe('Plan', () => {
  it('commence le lundi de la semaine de départ et compte 7 jours par semaine', () => {
    const p = plan10k();
    expect(p.weeks).toHaveLength(12);
    expect(p.weeks[0]!.sessions[0]!.date).toBe('2026-12-07');
    expect(p.weeks.every(w => w.sessions.length === 7)).toBe(true);
    expect(p.weeks[1]!.sessions[0]!.date).toBe('2026-12-14');
  });

  it('ne place des séances que les jours disponibles (la course exceptée)', () => {
    const p = plan10k();
    for (const w of p.weeks) for (const s of w.sessions) {
      if (s.type !== 'rest' && s.type !== 'race') expect(coureur.days).toContain(s.day);
    }
  });

  it('met la sortie longue le jour choisi, sauf la semaine de course', () => {
    const p = plan10k();
    for (const w of p.weeks.slice(0, -1)) expect(w.sessions[coureur.longDay]!.type).toBe('long');
  });

  it('finit par la course, le dimanche de la dernière semaine, au temps objectif', () => {
    const goal = proposeGoal(coureur, 45);
    const p = buildPlan(coureur, goal, 45, 25, START);
    const race = p.weeks.at(-1)!.sessions[6]!;
    expect(race.type).toBe('race');
    const raceBlock = race.blocks.find(b => b.kind === 'RACE')!;
    expect(raceBlock.dur / (raceBlock.pace as number)).toBeCloseTo(10, 6); // 10 km à l’allure objectif
    expect(race.min).toBeGreaterThanOrEqual(goal.time);
  });

  it('une seule séance de qualité par semaine en phase de base', () => {
    const p = plan10k();
    for (const w of p.weeks.filter(w => w.phase === 'base')) {
      expect(w.sessions.filter(s => s.type === 'quality')).toHaveLength(1);
    }
  });

  it('les allures montent par paliers de 4 semaines, sans dépasser le VDOT cible', () => {
    const goal = proposeGoal(coureur, 45);
    const p = buildPlan(coureur, goal, 45, 25, START);
    const vd = p.weeks.map(w => w.vdot);
    vd.slice(1).forEach((v, i) => expect(v).toBeGreaterThanOrEqual(vd[i]!));
    expect(vd[0]).toBe(45);
    expect(vd[3]).toBe(45);
    expect(vd[4]).toBeGreaterThan(45);
    expect(Math.max(...vd)).toBeLessThanOrEqual(goal.vdotTarget);
  });

  it('prescrit le seuil à l’allure T du VDOT de la semaine', () => {
    const p = plan10k();
    const w = p.weeks[0]!;
    const tempo = w.sessions.find(s => s.key === 'T')!;
    const rep = tempo.blocks.find(b => b.kind === 'T')!;
    expect(rep.pace).toBeCloseTo(trainingPaces(w.vdot).T, 6);
  });

  it('aucune séance ne dépasse la durée maximale choisie (la course exceptée)', () => {
    for (const days of [[1, 3, 6], [1, 3, 4, 6], [0, 1, 2, 3, 4, 6]]) {
      const q = { ...coureur, distance: 'marathon' as const, maxMin: 90, days, freq: days.length };
      const p = buildPlan(q, proposeGoal(q, 45), 45, 40, START);
      for (const w of p.weeks) for (const s of w.sessions) if (s.type !== 'race') expect(s.min).toBeLessThanOrEqual(90);
    }
  });

  it('un footing n’est jamais plus long que la sortie longue de la semaine', () => {
    const q = { ...coureur, distance: '5k' as const, freq: 3, days: [1, 3, 6] };
    const p = buildPlan(q, proposeGoal(q, 45), 45, 25, START);
    for (const w of p.weeks.slice(0, -1)) {
      const long = w.sessions.find(s => s.type === 'long')!;
      for (const s of w.sessions) if (s.type === 'easy') expect(s.km).toBeLessThanOrEqual(long.km);
    }
  });
});
