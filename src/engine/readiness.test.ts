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
    // en log : 51 ms est à environ −2,4 écarts-types de la normale (56 et 64 ms en alternance)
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

  it('HRV en moyenne glissante sur 7 jours sous la normale (−0,5 écart-type) : prudence, même si la nuit est correcte', () => {
    const h = history();
    h.splice(-1, 0, ...Array.from({ length: 6 }, (_, i) => ({ date: 'bas' + i, sleep: 7.5, hrv: 55, rhr: 50, load: 50 })));
    h.at(-1)!.hrv = 58; // à elle seule, cette nuit est dans la normale
    const r = readiness(h);
    expect(r.verdict).toBe('prudence');
    expect(r.cause).toBe('hrv');
  });

  it('la charge des 7 derniers jours ne change pas le verdict (ratio aigu/chronique non prédictif)', () => {
    const h = history();
    for (const d of h.slice(-8, -1)) d.load = 80;
    expect(readiness(h).verdict).toBe('pret');
  });

  it('sans assez d’historique, l’HRV ne compte pas, le sommeil si', () => {
    expect(verdictOf({ hrv: 20 }, 3)).toBe('pret');
    expect(verdictOf({ sleep: 4 }, 3)).toBe('repos');
    expect(verdictOf({ sleep: 4 }, 0)).toBe('repos');
  });

  it('la moyenne de sommeil sur 7 jours ne compte que les nuits connues', () => {
    expect(readiness(history({}, 3)).sleep7).toBeCloseTo(7.5, 6);
  });

  it('sans aucun jour, refuse de rendre un verdict au lieu de planter sur undefined', () => {
    expect(() => readiness([])).toThrow(/aucun jour/i);
  });

  it('une HRV à 0 (mesure absente) ne produit jamais de NaN : elle est ignorée', () => {
    const h = history();
    h[10]!.hrv = 0;
    h.at(-1)!.hrv = 0;
    const r = readiness(h);
    for (const v of [r.hrvZ, r.hrvRollingZ, r.hrvMean]) expect(Number.isFinite(v)).toBe(true);
    expect(r.verdict).toBe('pret');
  });
});
