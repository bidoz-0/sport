/* Point de départ du plan : VDOT actuel et charge actuelle, tirés des données du coureur. */
import { addDays, toIso, vdotFromPerformance, type Plan } from '@/engine';

type CurrentLoad = Plan['current'];
import type { RunnerData } from '../data/types';

export interface StartingPoint {
  vdot: number;
  current: CurrentLoad;
}

/** Fenêtre du volume actuel : 3 semaines, pour lisser une semaine atypique. */
const VOLUME_DAYS = 21;
/** Fenêtre de la plus longue sortie récente (garde-fou 6). */
const LONGEST_DAYS = 30;

export function startingPoint(data: RunnerData, today: Date): StartingPoint {
  const since = (n: number) => toIso(addDays(today, -n));
  const todayIso = toIso(today);
  const inWindow = (n: number) => data.runs.filter(r => r.date >= since(n) && r.date < todayIso);
  const volume = inWindow(VOLUME_DAYS).reduce((a, r) => a + r.km, 0) / (VOLUME_DAYS / 7);
  const longest = Math.max(0, ...inWindow(LONGEST_DAYS).map(r => r.km));
  return {
    vdot: vdotFromPerformance(data.reference.distanceM, data.reference.timeMin),
    current: { weekKm: Math.round(volume * 10) / 10, longestRunKm: Math.round(longest * 10) / 10 },
  };
}
