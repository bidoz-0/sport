import { describe, expect, it } from 'vitest';
import { SESSIONS, trainingPaces, type PlannedSession } from '@/engine';
import { structureRows } from './format';

const p = trainingPaces(45);
const planned = (s: ReturnType<typeof SESSIONS.strides>) => s as PlannedSession;

describe('structureRows', () => {
  it('regroupe les lignes droites et leurs récups sur une ligne', () => {
    const rows = structureRows(planned(SESSIONS.strides(p, 8)));
    expect(rows.map(r => r.what)).toEqual(['Facile', '6 × 20 s, récup 1 min trot', 'Retour au calme']);
    expect(rows[1]!.hard).toBe(true);
    expect(rows[0]!.hard).toBe(false);
  });
  it('regroupe un fractionné', () => {
    const rows = structureRows(planned(SESSIONS.intervals(p, 0, 'dev')));
    expect(rows.map(r => r.what)).toEqual(['Échauffement', '5 × 3 min, récup 2 min trot', 'Retour au calme']);
  });
  it('une séance facile reste une ligne', () => {
    expect(structureRows(planned(SESSIONS.easy(p, 8)))).toHaveLength(1);
  });
});
