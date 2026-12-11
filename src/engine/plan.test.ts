import { describe, expect, it } from 'vitest';
import { buildPlan, phasesFor } from './plan';
import { checkPlan } from './guardrails';
import { proposeGoal } from './goal';
import { trainingPaces } from './vdot';
import { current } from './test-helpers';
import type { Questionnaire } from './types';

const START = new Date(2026, 11, 9); // un mercredi
const coureur: Questionnaire = { distance: '10k', experience: '3-5', freq: 4, days: [1, 3, 4, 6], longDay: 6, maxMin: 100 };
const plan10k = () => buildPlan(coureur, proposeGoal(coureur, 45), 45, current(25), START);

describe('Phases', () => {
  it('enchaîne Base, Développement, Affûtage et couvre toutes les semaines', () => {
    for (const [weeks, distance] of [[8, '5k'], [12, '10k'], [14, 'semi'], [18, 'marathon']] as const) {
      const ph = phasesFor(weeks, distance);
      expect(ph.map(p => p.id)).toEqual(['base', 'dev', 'taper']);
      expect(ph.reduce((a, p) => a + p.weeks, 0)).toBe(weeks);
    }
  });
  it('affûte 2 semaines quelle que soit la distance (Bosquet 2007)', () => {
    for (const [weeks, distance] of [[10, '5k'], [12, '10k'], [14, 'semi'], [18, 'marathon']] as const)
      expect(phasesFor(weeks, distance).at(-1)!.weeks).toBe(2);
  });
});

describe('Affûtage (Bosquet 2007 : 2 semaines, volume −41 à −60 %, intensité et fréquence maintenues)', () => {
  const p = buildPlan(coureur, proposeGoal(coureur, 45), 45, { weekKm: 30, longestRunKm: 11 }, START);
  const taper = p.weeks.filter(w => w.taper);
  const lastLoad = p.weeks.filter(w => !w.taper && !w.recovery).at(-1)!;
  const training = (w: typeof lastLoad) => w.sessions.reduce((a, s) => a + (s.type === 'race' ? 0 : s.km), 0);

  it('baisse le volume de 41 à 60 % en moyenne, de façon progressive', () => {
    const [a, b] = taper.map(training) as [number, number];
    const reduction = 1 - (a + b) / 2 / training(lastLoad);
    expect(reduction).toBeGreaterThanOrEqual(0.41);
    expect(reduction).toBeLessThanOrEqual(0.6);
    expect(b).toBeLessThan(a);
  });

  it('garde une séance de qualité chaque semaine', () => {
    for (const w of taper) expect(w.sessions.some(s => s.type === 'quality')).toBe(true);
  });

  it('garde le même nombre de jours de course', () => {
    for (const w of taper) expect(w.sessions.filter(s => s.type !== 'rest').length).toBe(coureur.days.length);
  });
});

describe('Plan', () => {
  it('commence le lundi de la semaine de départ et compte 7 jours par semaine', () => {
    const p = plan10k();
    expect(p.weeks).toHaveLength(12);
    expect(p.weeks[0]!.sessions[0]!.date).toBe('2026-12-07');
    expect(p.weeks.every(w => w.sessions.length === 7)).toBe(true);
    expect(p.weeks[1]!.sessions[0]!.date).toBe('2026-12-14');
  });

  it('ne place des séances que les jours disponibles (la course exceptée)', () => {
    const p = plan10k();
    for (const w of p.weeks) for (const s of w.sessions) {
      if (s.type !== 'rest' && s.type !== 'race') expect(coureur.days).toContain(s.day);
    }
  });

  it('met la sortie longue le jour choisi, sauf la semaine de course', () => {
    const p = plan10k();
    for (const w of p.weeks.slice(0, -1)) expect(w.sessions[coureur.longDay]!.type).toBe('long');
  });

  it('finit par la course, le dimanche de la dernière semaine, au temps objectif', () => {
    const goal = proposeGoal(coureur, 45);
    const p = buildPlan(coureur, goal, 45, current(25), START);
    const race = p.weeks.at(-1)!.sessions[6]!;
    expect(race.type).toBe('race');
    const raceBlock = race.blocks.find(b => b.kind === 'RACE')!;
    expect(raceBlock.dur / (raceBlock.pace as number)).toBeCloseTo(10, 6); // 10 km à l’allure objectif
    expect(race.min).toBeGreaterThanOrEqual(goal.time);
  });

  it('une seule séance de qualité par semaine en phase de base', () => {
    const p = plan10k();
    for (const w of p.weeks.filter(w => w.phase === 'base')) {
      expect(w.sessions.filter(s => s.type === 'quality')).toHaveLength(1);
    }
  });

  it('les allures montent par paliers de 4 semaines, sans dépasser le VDOT cible', () => {
    const goal = proposeGoal(coureur, 45);
    const p = buildPlan(coureur, goal, 45, current(25), START);
    const vd = p.weeks.map(w => w.vdot);
    vd.slice(1).forEach((v, i) => expect(v).toBeGreaterThanOrEqual(vd[i]!));
    expect(vd[0]).toBe(45);
    expect(vd[3]).toBe(45);
    expect(vd[4]).toBeGreaterThan(45);
    expect(Math.max(...vd)).toBeLessThanOrEqual(goal.vdotTarget);
  });

  it('prescrit le seuil à l’allure T du VDOT de la semaine', () => {
    const p = plan10k();
    const w = p.weeks[0]!;
    const tempo = w.sessions.find(s => s.key === 'T')!;
    const rep = tempo.blocks.find(b => b.kind === 'T')!;
    expect(rep.pace).toBeCloseTo(trainingPaces(w.vdot).T, 6);
  });

  it('aucune séance ne dépasse la durée maximale choisie (la course exceptée)', () => {
    for (const days of [[1, 3, 6], [1, 3, 4, 6], [0, 1, 2, 3, 4, 6]]) {
      const q = { ...coureur, distance: 'marathon' as const, maxMin: 90, days, freq: days.length };
      const p = buildPlan(q, proposeGoal(q, 45), 45, current(40), START);
      for (const w of p.weeks) for (const s of w.sessions) if (s.type !== 'race') expect(s.min).toBeLessThanOrEqual(90);
    }
  });

  it('limites de Daniels : seuil ≤ 10 % et fractionné ≤ 8 % du volume de la semaine (dès 40 km)', () => {
    const q = { ...coureur, distance: 'semi' as const, freq: 5, days: [0, 1, 3, 4, 6] };
    const p = buildPlan(q, proposeGoal(q, 45), 45, current(45), START);
    const repKm = (w: (typeof p.weeks)[number], kind: 'T' | 'I') =>
      w.sessions.flatMap(s => s.blocks).filter(b => b.kind === kind).reduce((a, b) => a + b.dur / (b.pace as number), 0);
    for (const w of p.weeks.filter(w => w.km >= 40)) {
      expect(repKm(w, 'T')).toBeLessThanOrEqual(w.km * 0.1 + 1e-9);
      expect(repKm(w, 'I')).toBeLessThanOrEqual(w.km * 0.08 + 1e-9);
    }
  });

  it('la sortie longue ne dépasse jamais 150 min (Daniels), même avec une durée maximale plus grande', () => {
    const q = { ...coureur, distance: 'marathon' as const, maxMin: 240 };
    const p = buildPlan(q, proposeGoal(q, 40), 40, current(90), START); // 30 % de 90 km ≈ 27 km ≈ 175 min
    for (const w of p.weeks) for (const s of w.sessions) if (s.type === 'long') expect(s.min).toBeLessThanOrEqual(150);
    expect(Math.max(...p.weeks.flatMap(w => w.sessions).filter(s => s.type === 'long').map(s => s.min))).toBeGreaterThan(140);
  });

  it('un footing n’est jamais plus long que la sortie longue de la semaine', () => {
    const q = { ...coureur, distance: '5k' as const, freq: 3, days: [1, 3, 6] };
    const p = buildPlan(q, proposeGoal(q, 45), 45, current(25), START);
    for (const w of p.weeks.slice(0, -1)) {
      const long = w.sessions.find(s => s.type === 'long')!;
      for (const s of w.sessions) if (s.type === 'easy') expect(s.km).toBeLessThanOrEqual(long.km);
    }
  });
});

describe('Coureur à faible volume (débutant, reprise)', () => {
  it('ne reçoit jamais un plan qui enfreint un garde-fou, quel que soit son point de départ', () => {
    const failures: string[] = [];
    for (const distance of ['5k', '10k', 'semi', 'marathon'] as const)
      for (const freq of [3, 4, 5] as const) {
        const q: Questionnaire = { distance, experience: '1-2', freq, days: freq === 3 ? [1, 3, 6] : freq === 4 ? [1, 3, 5, 6] : [0, 1, 3, 5, 6], longDay: 6, maxMin: 100 };
        for (let km = 2; km <= 40; km++)
          for (const share of [0.3, 0.5, 0.8])
            for (const vdot of [30, 40, 50]) {
              const longestRunKm = Math.round(km * share * 10) / 10;
              const plan = buildPlan(q, proposeGoal(q, vdot), vdot, { weekKm: km, longestRunKm }, START);
              for (const v of checkPlan(plan)) failures.push(`${distance} ${freq} séances, ${km} km/sem, plus longue ${longestRunKm} km : ${v.message}`);
            }
      }
    expect(failures.slice(0, 5)).toEqual([]);
  });
});

describe('Allures du plan : paliers de VDOT', () => {
  it('le VDOT du plan atteint la cible à la dernière réestimation, puis la garde', () => {
    for (const [weeks, distance] of [[8, '5k'], [12, '10k'], [14, 'semi'], [18, 'marathon']] as const) {
      const q: Questionnaire = { ...coureur, distance };
      const goal = proposeGoal(q, 45, weeks);
      const plan = buildPlan(q, goal, 45, current(25), START);
      const vdots = plan.weeks.map(w => w.vdot);
      expect(vdots[0]).toBeCloseTo(45, 6);
      expect(vdots.at(-1)).toBeCloseTo(goal.vdotTarget, 6);
      expect(vdots).toEqual([...vdots].sort((a, b) => a - b));
    }
  });
});
