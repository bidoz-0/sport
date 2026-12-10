import { describe, expect, it } from 'vitest';
import { formatPace, formatTime, formatHours } from './format';

describe('formatage', () => {
  it('écrit une allure en min:s', () => {
    expect(formatPace(4.7)).toBe('4:42');
    expect(formatPace(5)).toBe('5:00');
    expect(formatPace(4.9999)).toBe('5:00'); // pas de « 4:60 »
  });
  it('écrit un temps de course', () => {
    expect(formatTime(47.5)).toBe('47:30');
    expect(formatTime(95)).toBe('1:35:00');
    expect(formatTime(190 + 49 / 60)).toBe('3:10:49');
  });
  it('écrit une durée de sommeil', () => {
    expect(formatHours(7.5)).toBe('7 h 30');
    expect(formatHours(4.67)).toBe('4 h 40');
    expect(formatHours(6.999)).toBe('7 h 00');
  });
});
