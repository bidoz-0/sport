import { DISTANCES } from './distances';
import { formatTime } from './format';
import type { DistanceId } from './types';
import { midPace, type TrainingPaces } from './vdot';

export type BlockKind = 'E' | 'M' | 'T' | 'I' | 'R' | 'REC' | 'RACE';
export type SessionType = 'easy' | 'long' | 'quality' | 'race' | 'rest';
export type PhaseId = 'base' | 'dev' | 'taper';

export interface Block {
  kind: BlockKind;
  /** Durée en minutes. */
  dur: number;
  label: string;
  /** Allure en min/km, ou fourchette [rapide, lente] pour E. */
  pace: number | [number, number];
}

export interface Session {
  type: SessionType;
  /** Allure des répétitions d'une séance de qualité. */
  key?: 'T' | 'I';
  title: string;
  short: string;
  blocks: Block[];
}

/** Blocs dont le temps compte dans les 20 % d'intensité. */
export const HARD_KINDS: readonly BlockKind[] = ['T', 'I', 'R', 'M', 'RACE'];

const block = (kind: BlockKind, dur: number, label: string, pace: Block['pace']): Block => ({ kind, dur, label, pace });

/** Durée (min, multiple de 5, arrondie vers le bas) pour courir km à allure E. */
const easyMinutes = (p: TrainingPaces, km: number) => Math.floor((km * midPace(p.E)) / 5) * 5;

export function sessionKm(s: Session): number {
  return s.blocks.reduce((a, b) => a + b.dur / midPace(b.pace), 0);
}
export function sessionMin(s: Session): number {
  return s.blocks.reduce((a, b) => a + b.dur, 0);
}
export function hardMin(s: Session): number {
  return s.blocks.reduce((a, b) => a + (HARD_KINDS.includes(b.kind) ? b.dur : 0), 0);
}
/** Séance intense : séance de qualité ou course (garde-fou 3). */
export const isIntense = (s: Session | undefined) => !!s && (s.type === 'quality' || s.type === 'race');

function reps(n: number, m: number, kind: BlockKind, pace: number, rec: number, easy: [number, number]): Block[] {
  const out: Block[] = [];
  for (let i = 0; i < n; i++) {
    out.push(block(kind, m, i + 1 + '/' + n, pace));
    if (i < n - 1) out.push(block('REC', rec, 'Récup trot', easy));
  }
  return out;
}

export const qualityTitle = (key: 'T' | 'I', n: number, m: number) => ({
  title: (key === 'T' ? 'Seuil ' : 'Fractionné ') + n + '×' + m + '′',
  short: (key === 'T' ? 'Seuil ' : 'VMA ') + n + '×' + m + '′',
});

/** Minutes des blocs fixes de « Footing + lignes droites » : 6 × 20 s, 5 récupérations d'1 min, 2 min de retour au calme (≈ 9 min). */
const STRIDES_FIXED_MIN = 9;

export const SESSIONS = {
  easy(p: TrainingPaces, km: number): Session {
    return { type: 'easy', title: 'Footing facile', short: 'Footing', blocks: [block('E', easyMinutes(p, km), 'Facile', p.E)] };
  },
  strides(p: TrainingPaces, km: number): Session {
    // 6 × 20 s à allure R (2 min) avec 1 min de trot : 2 min plus rapides que le facile couvrent un peu plus de distance.
    const extraKm = 2 / p.R - 2 / midPace(p.E);
    const dur = easyMinutes(p, km - extraKm);
    // Il faut au moins 1 min de facile avant les lignes droites (9 min de blocs fixes : 6 × 20 s, 5 × 1 min, retour au calme).
    if (dur - STRIDES_FIXED_MIN < 1) return SESSIONS.easy(p, km);
    return {
      type: 'easy', title: 'Footing + lignes droites', short: 'Footing + LD',
      blocks: [block('E', dur - STRIDES_FIXED_MIN, 'Facile', p.E), ...reps(6, 20 / 60, 'R', p.R, 1, p.E), block('E', 2, 'Retour au calme', p.E)],
    };
  },
  tempo(p: TrainingPaces, idx: number, phase: PhaseId): Session {
    const sets = phase === 'base' ? [[3, 6], [3, 7], [4, 6]] : phase === 'taper' ? [[2, 8]] : [[3, 8], [4, 8], [3, 10], [2, 15]];
    const [n, m] = sets[Math.min(idx, sets.length - 1)]!;
    return {
      type: 'quality', key: 'T', ...qualityTitle('T', n!, m!),
      blocks: [block('E', 15, 'Échauffement', p.E), ...reps(n!, m!, 'T', p.T, 2, p.E), block('E', 10, 'Retour au calme', p.E)],
    };
  },
  intervals(p: TrainingPaces, idx: number, phase: PhaseId): Session {
    const sets = phase === 'taper' ? [[4, 2]] : [[5, 3], [6, 3], [5, 4], [4, 5]];
    const [n, m] = sets[Math.min(idx, sets.length - 1)]!;
    return {
      type: 'quality', key: 'I', ...qualityTitle('I', n!, m!),
      blocks: [block('E', 15, 'Échauffement', p.E), ...reps(n!, m!, 'I', p.I, m! >= 4 ? 3 : 2, p.E), block('E', 10, 'Retour au calme', p.E)],
    };
  },
  long(p: TrainingPaces, km: number, phase: PhaseId, distance?: DistanceId): Session {
    const withM = phase === 'dev' && (distance === 'semi' || distance === 'marathon') && easyMinutes(p, km) >= 50;
    // 20 min à allure M couvrent plus de distance que 20 min en facile : on le retire du facile.
    const dur = easyMinutes(p, withM ? km - (20 / p.M - 20 / midPace(p.E)) : km);
    return {
      type: 'long', title: 'Sortie longue', short: 'SL ' + Math.round(km) + ' km',
      blocks: withM ? [block('E', dur - 20, 'Facile', p.E), block('M', 20, 'Allure marathon', p.M)] : [block('E', dur, 'Facile', p.E)],
    };
  },
  race(p: TrainingPaces, distance: DistanceId, goalTime: number): Session {
    const km = DISTANCES[distance].m / 1000;
    return {
      type: 'race', title: 'Course : ' + DISTANCES[distance].label, short: 'Course',
      blocks: [block('E', 15, 'Échauffement', p.E), block('RACE', goalTime, 'Objectif ' + formatTime(goalTime), goalTime / km)],
    };
  },
};
