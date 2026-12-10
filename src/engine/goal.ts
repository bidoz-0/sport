import { DISTANCES } from './distances';
import type { Ambition, DistanceId, Questionnaire } from './types';
import { predictRaceTime } from './vdot';

export interface Goal {
  distance: DistanceId;
  distanceM: number;
  weeks: number;
  vdotTarget: number;
  /** Temps objectif, en minutes. */
  time: number;
  /** Temps prédit aujourd'hui, en minutes. */
  now: number;
  ambition: Ambition;
}

const MAX_VDOT_GAIN = 7;
const FREQ_FACTOR: Record<number, number> = { 3: 0.8, 4: 1, 5: 1.1, 6: 1.15 };
const GAIN_BY_EXPERIENCE = { debut: 0.32, '1-2': 0.25, '3-5': 0.17, '5+': 0.12 } as const;
const AMBITION_FACTOR: Record<Ambition, number> = { prudent: 0.6, propose: 1, ambitieux: 1.35 };

/** Gain de VDOT attendu par semaine d'entraînement. */
function gainPerWeek(q: Questionnaire): number {
  return (GAIN_BY_EXPERIENCE[q.experience] ?? 0.2) * (FREQ_FACTOR[q.freq] ?? 1);
}

export function proposeGoal(q: Questionnaire, vdotNow: number, weeks?: number, ambition: Ambition = 'propose'): Goal {
  const d = DISTANCES[q.distance];
  const w = weeks ?? d.weeks;
  const gain = Math.min(w * gainPerWeek(q) * AMBITION_FACTOR[ambition], MAX_VDOT_GAIN);
  const vdotTarget = vdotNow + gain;
  // Arrondi « propre » vers le haut : on reste honnête.
  const time = Math.ceil(predictRaceTime(vdotTarget, d.m) / d.roundMin) * d.roundMin;
  return { distance: q.distance, distanceM: d.m, weeks: w, vdotTarget, time, now: predictRaceTime(vdotNow, d.m), ambition };
}
