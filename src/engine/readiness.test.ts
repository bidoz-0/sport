import { describe, expect, it } from 'vitest';
import { readiness, type DayMetrics } from './readiness';

/** 28 jours stables : HRV 60 ± 4 ms, 7 h 30 de sommeil, charge régulière. */
function history(today: Partial<DayMetrics> = {}, days = 28): DayMetrics[] {
  const h: DayMetrics[] = [];
  for (let i = 0; i < days; i++) h.push({ date: 'j' + i, sleep: 7.5, hrv: i % 2 ? 64 : 56, rhr: 50, load: 50 });
  h.push({ date: 'today', sleep: 7.5, hrv: 60, rhr: 50, load: 0, ...today });
  return h;
}
const verdictOf = (today: Partial<DayMetrics>, days?: number) => readiness(history(today, days)).verdict;

describe('Forme du jour', () => {
  it('HRV, sommeil et charge dans la normale : prêt', () => {
    expect(verdictOf({})).toBe('pret');
  });

  it('garde-fou 4 : une douleur signalée donne repos, avec le conseil de consulter si elle persiste', () => {
    const r = readiness(history({ pain: true }));
    expect(r.verdict).toBe('repos');
    expect(r.reason).toMatch(/douleur/i);
    expect(r.reason).toMatch(/consulte/i);
  });

  it('garde-fou 5 : HRV très basse (plus de 2 écarts-types sous la normale) donne repos', () => {
    // normale 60 ms, écart-type 4 ms : 51 ms est à −2,25 écarts-types
    expect(verdictOf({ hrv: 51 })).toBe('repos');
  });

  it('garde-fou 5 : une nuit de moins de 5 h donne repos', () => {
    const r = readiness(history({ sleep: 4.5 }));
    expect(r.verdict).toBe('repos');
    expect(r.reason).toContain('4 h 30');
  });

  it('HRV sous la normale (entre 1 et 2 écarts-types) : prudence', () => {
    expect(verdictOf({ hrv: 55 })).toBe('prudence');
  });

  it('nuit courte (moins de 6 h 20) : prudence', () => {
    expect(verdictOf({ sleep: 6 })).toBe('prudence');
  });

  it('charge des 7 derniers jours bien au-dessus de celle des 4 semaines : prudence', () => {
    const h = history();
    for (const d of h.slice(-8, -1)) d.load = 80; // 7 jours à 80 contre 50 avant
    expect(readiness(h).verdict).toBe('prudence');
  });

  it('sans assez d’historique, l’HRV ne compte pas, le sommeil si', () => {
    expect(verdictOf({ hrv: 20 }, 3)).toBe('pret');
    expect(verdictOf({ sleep: 4 }, 3)).toBe('repos');
    expect(verdictOf({ sleep: 4 }, 0)).toBe('repos');
  });

  it('la moyenne de sommeil sur 7 jours ne compte que les nuits connues', () => {
    expect(readiness(history({}, 3)).sleep7).toBeCloseTo(7.5, 6);
  });
});
