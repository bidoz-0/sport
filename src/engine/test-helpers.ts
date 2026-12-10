import type { CurrentLoad } from './plan';

/** Charge actuelle d'un coureur qui court weekKm par semaine, sortie la plus longue à 40 % (6 km au moins). */
export const current = (weekKm: number): CurrentLoad => ({ weekKm, longestRunKm: Math.max(6, Math.round(weekKm * 0.4)) });
