import { describe, expect, it } from 'vitest';
import { parseRaceTime, referenceFromInput } from './reference';

describe('temps saisi à la main', () => {
  it('lit mm:ss et h:mm:ss', () => {
    expect(parseRaceTime('24:30')).toBeCloseTo(24.5, 6);
    expect(parseRaceTime('1:05:00')).toBeCloseTo(65, 6);
    expect(parseRaceTime(' 24:05 ')).toBeCloseTo(24 + 5 / 60, 6);
  });
  it('refuse le reste', () => {
    for (const bad of ['', 'abc', '24', '24:75', '0:00', '-5:00', '1:2:3:4', '99:99:99'])
      expect(parseRaceTime(bad), bad).toBeNull();
  });
  it('refuse un temps absurde pour la distance (plus rapide que le record du monde, ou plus lent que 20 min/km)', () => {
    expect(referenceFromInput('5k', '10:00')).toBeNull();
    expect(referenceFromInput('5k', '2:00:00')).toBeNull();
    expect(referenceFromInput('10k', '47:00')).toMatchObject({ distanceM: 10000, timeMin: 47, label: '10 km' });
    expect(referenceFromInput('5k', '24:00')).toMatchObject({ distanceM: 5000, label: '5 km' });
  });
});
