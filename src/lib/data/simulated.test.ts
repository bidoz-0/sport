import { describe, expect, it } from 'vitest';
import { simulatedRunner } from './simulated';

const TODAY = new Date(2026, 11, 10); // jeudi

describe('coureur fictif (données simulées)', () => {
  const data = simulatedRunner(TODAY);

  it('est marqué comme simulé', () => {
    expect(data.simulated).toBe(true);
  });

  it('couvre les 8 semaines qui précèdent, jusqu’à aujourd’hui', () => {
    expect(data.days).toHaveLength(57);
    expect(data.days[0]!.date).toBe('2026-10-15');
    expect(data.days.at(-1)!.date).toBe('2026-12-10');
  });

  it('court le mardi, le jeudi, le samedi et le dimanche, jamais aujourd’hui', () => {
    const weekdays = new Set(data.runs.map(r => (new Date(r.date + 'T12:00:00').getDay() + 6) % 7));
    expect([...weekdays].sort()).toEqual([1, 3, 5, 6]);
    expect(data.runs.some(r => r.date === '2026-12-10')).toBe(false);
  });

  it('a pour performance de référence un 5 km en 23:40', () => {
    expect(data.reference).toMatchObject({ distanceM: 5000, timeMin: 23 + 40 / 60 });
  });

  it('donne les mêmes chiffres pour le même jour', () => {
    expect(simulatedRunner(TODAY)).toEqual(data);
  });
});
