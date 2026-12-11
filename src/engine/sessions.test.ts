import { describe, expect, it } from 'vitest';
import { SESSIONS, sessionKm } from './sessions';
import { trainingPaces } from './vdot';

describe('Footing + lignes droites sur petite distance', () => {
  const p = trainingPaces(40);
  it('n’a jamais de bloc de durée nulle ou négative, même pour 1,5 à 3 km', () => {
    for (const km of [1.5, 2, 2.5, 3, 4, 8]) {
      const s = SESSIONS.strides(p, km);
      for (const b of s.blocks) expect(b.dur, `${km} km : ${b.label}`).toBeGreaterThan(0);
    }
  });
  it('retombe sur un footing simple quand il n’y a pas la place pour 6 lignes droites', () => {
    expect(SESSIONS.strides(p, 1.5).title).toBe('Footing facile');
  });
  it('garde la distance demandée quand il y a la place', () => {
    expect(sessionKm(SESSIONS.strides(p, 8))).toBeLessThanOrEqual(8.1);
    expect(SESSIONS.strides(p, 8).title).toBe('Footing + lignes droites');
  });
});
