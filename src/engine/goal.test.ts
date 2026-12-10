import { describe, expect, it } from 'vitest';
import { proposeGoal } from './goal';
import { predictRaceTime } from './vdot';
import type { Questionnaire } from './types';

const coureur: Questionnaire = {
  distance: '10k', experience: '3-5', freq: 4, days: [1, 3, 4, 6], longDay: 6, maxMin: 100,
};

describe('Objectif proposé', () => {
  it('propose par défaut 12 semaines pour un 10 km, 18 pour un marathon', () => {
    expect(proposeGoal(coureur, 45).weeks).toBe(12);
    expect(proposeGoal({ ...coureur, distance: 'marathon' }, 45).weeks).toBe(18);
  });

  it('vise un temps plus rapide que le temps actuel, arrondi à la demi-minute sur 10 km', () => {
    const g = proposeGoal(coureur, 45);
    expect(g.time).toBeLessThan(g.now);
    expect((g.time * 2) % 1).toBe(0);
  });

  it('arrondit vers le haut : le temps proposé n’est jamais plus rapide que ce que vaut le VDOT cible', () => {
    for (const distance of ['5k', '10k', 'semi', 'marathon'] as const) {
      const g = proposeGoal({ ...coureur, distance }, 42);
      expect(g.time).toBeGreaterThanOrEqual(predictRaceTime(g.vdotTarget, g.distanceM));
    }
  });

  it('l’ambition change l’écart : prudent < proposé < ambitieux', () => {
    const gain = (a: 'prudent' | 'propose' | 'ambitieux') => proposeGoal(coureur, 45, 12, a).vdotTarget - 45;
    expect(gain('prudent')).toBeLessThan(gain('propose'));
    expect(gain('propose')).toBeLessThan(gain('ambitieux'));
  });

  it('un débutant progresse plus vite par semaine qu’un coureur de 5 ans et plus', () => {
    const gain = (experience: Questionnaire['experience']) => proposeGoal({ ...coureur, experience }, 40, 10).vdotTarget - 40;
    expect(gain('debut')).toBeGreaterThan(gain('5+'));
  });

  it('ne promet jamais plus de 7 points de VDOT', () => {
    const g = proposeGoal({ ...coureur, experience: 'debut', freq: 6 }, 35, 30, 'ambitieux');
    expect(g.vdotTarget - 35).toBeCloseTo(7, 6);
  });
});
