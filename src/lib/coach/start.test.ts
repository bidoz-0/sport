import { describe, expect, it } from 'vitest';
import type { PastRun, RunnerData } from '../data/types';
import { startingPoint } from './start';

const TODAY = new Date(2026, 11, 10);
const run = (date: string, km: number): PastRun => ({ date, title: 'Footing', km, min: km * 6, avgPace: 6, avgHr: 140 });

const data = (runs: PastRun[]): RunnerData => ({
  simulated: true,
  days: [],
  runs,
  reference: { distanceM: 5000, timeMin: 23 + 38 / 60, label: '5 km', date: '2026-11-21' },
});

describe('point de départ du coureur', () => {
  const start = startingPoint(
    data([run('2026-11-05', 20), run('2026-11-15', 15), run('2026-11-20', 10), run('2026-12-01', 8), run('2026-12-09', 12)]),
    TODAY,
  );

  it('VDOT tiré de la performance de référence (5 km en 23:38 = VDOT 41 dans les tables de Daniels)', () => {
    expect(start.vdot).toBeCloseTo(41, 0);
  });

  it('volume actuel : moyenne hebdomadaire des 21 derniers jours', () => {
    expect(start.current.weekKm).toBe(10);
  });

  it('plus longue sortie récente : la plus longue des 30 derniers jours', () => {
    expect(start.current.longestRunKm).toBe(15);
  });

  it('sans aucune course récente, le volume part de zéro', () => {
    expect(startingPoint(data([]), TODAY).current).toEqual({ weekKm: 0, longestRunKm: 0 });
  });
});
