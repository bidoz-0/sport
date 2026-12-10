import type { DistanceId } from './types';

export interface DistanceInfo {
  m: number;
  label: string;
  /** Durée de plan proposée par défaut, en semaines. */
  weeks: number;
  /** Pic de volume hebdomadaire, en km. */
  peakKm: number;
  /** Pas d'arrondi du temps objectif, en minutes. */
  roundMin: number;
}

export const DISTANCES: Record<DistanceId, DistanceInfo> = {
  '5k': { m: 5000, label: '5 km', weeks: 10, peakKm: 36, roundMin: 0.25 },
  '10k': { m: 10000, label: '10 km', weeks: 12, peakKm: 42, roundMin: 0.5 },
  semi: { m: 21097.5, label: 'semi-marathon', weeks: 14, peakKm: 50, roundMin: 1 },
  marathon: { m: 42195, label: 'marathon', weeks: 18, peakKm: 62, roundMin: 1 },
};
