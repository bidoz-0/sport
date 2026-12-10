import { describe, expect, it } from 'vitest';
import { review, type ActualRun } from './review';
import { SESSIONS } from './sessions';
import { trainingPaces } from './vdot';

const p = trainingPaces(45);
const tempo = SESSIONS.tempo(p, 0, 'base'); // échauffement, 3 × 6′ à T avec 2 récups, retour au calme
const footing = SESSIONS.easy(p, 8);
const midE = (p.E[0] + p.E[1]) / 2;

/** Séance réalisée : allure de chaque bloc, FC qui monte de hrStep bpm par répétition. */
function actualOf(blocks: { kind: string }[], paceOf: (kind: string) => number, hrStep = 2): ActualRun {
  let hr = 150;
  const out = blocks.map(b => ({ pace: paceOf(b.kind), hr: b.kind === 'T' || b.kind === 'I' ? (hr += hrStep) : 140 }));
  return { blocks: out, km: 10, min: 60, avgPace: 6, avgHr: 145, zones: [0.2, 0.5, 0.2, 0.1, 0] };
}
const onTarget = (k: string) => (k === 'T' ? p.T : midE);

describe('Bilan de séance', () => {
  it('seuil dans la fourchette : le dit avec l’allure moyenne et l’allure visée', () => {
    const r = review(tempo, actualOf(tempo.blocks, onTarget));
    expect(r.lines[0]).toMatch(/^Seuil à \d:\d\d de moyenne pour \d:\d\d visé : dans la fourchette\.$/);
    expect(r.impact).toBe('Aucun changement sur le plan.');
  });

  it('seuil 10 s/km trop vite : le chiffre et le conseil de régularité', () => {
    const r = review(tempo, actualOf(tempo.blocks, k => (k === 'T' ? p.T - 10 / 60 : midE)));
    expect(r.lines[0]).toContain('10 s/km trop vite');
    expect(r.rows.filter(x => x.plan.kind === 'T').every(x => x.status === 'fast')).toBe(true);
  });

  it('répétitions trop lentes : la prochaine qualité garde les mêmes allures', () => {
    const r = review(tempo, actualOf(tempo.blocks, k => (k === 'T' ? p.T + 10 / 60 : midE)));
    expect(r.lines[0]).toContain('10 s/km trop lent');
    expect(r.impact).toBe('La prochaine séance de qualité garde les mêmes allures.');
  });

  it('dérive cardiaque de plus de 8 bpm : fatigue en fin de séance', () => {
    const r = review(tempo, actualOf(tempo.blocks, onTarget, 5)); // 3 répétitions : +10 bpm
    expect(r.lines[1]).toBe('Dérive cardiaque de 10 bpm entre la première et la dernière répétition : fatigue en fin de séance.');
  });

  it('compte les blocs faciles courus trop vite', () => {
    const r = review(tempo, actualOf(tempo.blocks, k => (k === 'T' ? p.T : p.E[0] - 0.2)));
    expect(r.lines).toContain('4 blocs faciles trop rapides. Le facile doit rester facile : c’est 80 % du plan.');
  });

  it('footing : résume allure et FC, et vérifie la zone facile', () => {
    const r = review(footing, { blocks: [{ pace: midE, hr: 140 }], km: 8, min: 50, avgPace: 6.25, avgHr: 141, zones: [0.3, 0.7, 0, 0, 0] });
    expect(r.lines).toEqual(['Footing tenu à 6:15 /km, FC moyenne 141 bpm.', 'Parties faciles dans la zone visée.']);
  });

  it('séance écourtée : les blocs non courus sont marqués manquants', () => {
    const a = actualOf(tempo.blocks.slice(0, 3), onTarget);
    const r = review(tempo, a);
    expect(r.rows).toHaveLength(tempo.blocks.length);
    expect(r.rows.filter(x => x.status === 'missing')).toHaveLength(tempo.blocks.length - 3);
  });
});
