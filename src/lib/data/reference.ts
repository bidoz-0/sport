/* Performance de référence saisie à la main : sert quand intervals.icu n'a aucune course d'au moins 3 km. */
import { DISTANCES } from '@/engine';
import type { DistanceId } from '@/engine';
import type { ReferencePerformance } from './types';

/** Minutes depuis « mm:ss » ou « h:mm:ss ». Rend null si ce n'est pas un temps valide. */
export function parseRaceTime(text: string): number | null {
  const parts = text.trim().split(':');
  if (parts.length < 2 || parts.length > 3 || !parts.every(p => /^\d{1,2}$/.test(p))) return null;
  const nums = parts.map(Number);
  const [h, m, s] = parts.length === 3 ? nums as [number, number, number] : [0, ...nums] as [number, number, number];
  if (m > 59 || s > 59) return null;
  const min = h * 60 + m + s / 60;
  return min > 0 ? min : null;
}

/** Vitesse plausible : plus lent que 2 min/km au record du monde (≈ 2:30/km sur 5 km), plus rapide que 20 min/km. */
const MIN_PACE = 2.5;
const MAX_PACE = 20;

export function referenceFromInput(distance: DistanceId, timeText: string): Pick<ReferencePerformance, 'distanceM' | 'timeMin' | 'label'> | null {
  const timeMin = parseRaceTime(timeText);
  const d = DISTANCES[distance];
  if (timeMin === null) return null;
  const pace = timeMin / (d.m / 1000);
  if (pace < MIN_PACE || pace > MAX_PACE) return null;
  return { distanceM: d.m, timeMin, label: d.label };
}
