import { describe, expect, it } from 'vitest';
import { vdotFromPerformance, predictRaceTime, trainingPaces } from './vdot';

// Valeurs de référence : tables publiées de Jack Daniels (Daniels' Running Formula).
const sec = (m: number, s: number, h = 0) => (h * 3600 + m * 60 + s) / 60; // -> minutes
const paceSec = (minPerKm: number) => minPerKm * 60;

describe('VDOT', () => {
  it('tire le VDOT d’une performance de référence', () => {
    expect(vdotFromPerformance(5000, sec(19, 57))).toBeCloseTo(50, 0);
    expect(vdotFromPerformance(10000, sec(50, 3))).toBeCloseTo(40, 0);
    expect(vdotFromPerformance(42195, sec(43, 25, 2))).toBeCloseTo(60, 0);
  });

  it.each([
    [40, 5000, sec(24, 8)],
    [40, 10000, sec(50, 3)],
    [40, 42195, sec(49, 45, 3)],
    [50, 5000, sec(19, 57)],
    [50, 10000, sec(41, 21)],
    [50, 21097.5, sec(31, 35, 1)],
    [50, 42195, sec(10, 49, 3)],
    [60, 5000, sec(17, 3)],
    [60, 10000, sec(35, 22)],
  ])('VDOT %i prédit le temps de la table sur %i m (à 15 s près)', (vdot, dist, expected) => {
    expect(Math.abs(predictRaceTime(vdot, dist) - expected) * 60).toBeLessThanOrEqual(15);
  });
});

describe('Allures d’entraînement', () => {
  it.each([
    // VDOT, T (s/km), I (s/km) d’après la table de Daniels
    [40, 5 * 60 + 6, 4 * 60 + 42],
    [50, 4 * 60 + 15, 3 * 60 + 55],
    [60, 3 * 60 + 40, 3 * 60 + 23],
  ])('VDOT %i : seuil et intervalle à 3 s/km près de la table', (vdot, t, i) => {
    const p = trainingPaces(vdot);
    expect(Math.abs(paceSec(p.T) - t)).toBeLessThanOrEqual(3);
    expect(Math.abs(paceSec(p.I) - i)).toBeLessThanOrEqual(3);
  });

  it('l’allure M est l’allure du marathon prédit, à 5 s/km près', () => {
    for (const vdot of [40, 50, 60]) {
      const marathonPace = predictRaceTime(vdot, 42195) / 42.195;
      expect(Math.abs(paceSec(trainingPaces(vdot).M) - paceSec(marathonPace))).toBeLessThanOrEqual(5);
    }
  });

  it('les allures vont de la plus lente à la plus rapide : E > M > T > I > R', () => {
    for (const vdot of [30, 45, 70]) {
      const p = trainingPaces(vdot);
      expect(p.E[0]).toBeLessThan(p.E[1]); // fourchette E : [rapide, lente]
      expect(p.E[0]).toBeGreaterThan(p.M);
      expect(p.M).toBeGreaterThan(p.T);
      expect(p.T).toBeGreaterThan(p.I);
      expect(p.I).toBeGreaterThan(p.R);
    }
  });

  it('un VDOT plus haut donne des allures plus rapides', () => {
    expect(trainingPaces(51).T).toBeLessThan(trainingPaces(50).T);
  });
});
