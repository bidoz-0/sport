import { describe, expect, it } from 'vitest';
import { toIso } from '@/engine';
import { localToday } from './today';

describe('date du jour du coureur', () => {
  it('suit l’heure de Paris, pas celle du serveur (UTC sur un serveur ou un runner)', () => {
    expect(toIso(localToday(new Date('2026-12-10T23:30:00Z'), 'Europe/Paris'))).toBe('2026-12-11');
    expect(toIso(localToday(new Date('2026-12-10T22:30:00Z'), 'Europe/Paris'))).toBe('2026-12-10');
  });
  it('en été aussi (UTC+2)', () => {
    expect(toIso(localToday(new Date('2026-07-01T22:30:00Z'), 'Europe/Paris'))).toBe('2026-07-02');
  });
});
