/* Coureur fictif : 8 semaines d'historique simulé (courses, sommeil, HRV), repris du prototype.
   Tiré d'un générateur pseudo-aléatoire à graine fixe : mêmes chiffres pour le même jour. */
import { addDays, toIso } from '@/engine';
import type { DayMetrics } from '@/engine';
import type { PastRun, RunnerData } from './types';

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const RUN_DAYS = [1, 3, 5, 6];
const HISTORY_DAYS = 56;
const TEST_DAYS_AGO = 19;
const BEST_5K = 23 + 40 / 60;

export function simulatedRunner(today: Date): RunnerData {
  const r = rng(42);
  const t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const days: DayMetrics[] = [];
  const runs: PastRun[] = [];
  let referenceDate = '';

  for (let i = HISTORY_DAYS; i >= 0; i--) {
    const d = addDays(t0, -i);
    const wd = (d.getDay() + 6) % 7;
    const week = Math.floor((HISTORY_DAYS - i) / 7);
    const day: DayMetrics = {
      date: toIso(d),
      sleep: 6.6 + r() * 1.5,
      hrv: 56 + (r() - 0.5) * 12 + week * 0.4,
      rhr: Math.round(53 - week * 0.2 + (r() - 0.5) * 4),
      load: 0,
    };
    if (i > 0 && RUN_DAYS.includes(wd)) {
      const base = 22 + week * 0.8;
      const test = i === TEST_DAYS_AGO;
      const km = test ? 7.2 : wd === 6 ? base * 0.32 : wd === 1 ? base * 0.24 : base * 0.22;
      const pace = test ? 4.92 : wd === 1 ? 5.25 : 6.05 - week * 0.02 + (r() - 0.5) * 0.15;
      const avgHr = test ? 176 : wd === 1 ? 162 : 142 + Math.round(r() * 6);
      const title = test ? 'Test 5 km (parkrun)' : wd === 6 ? 'Sortie longue' : wd === 1 ? 'Seuil' : 'Footing';
      runs.push({ date: day.date, title, km, min: km * pace, avgPace: pace, avgHr });
      day.load = km * pace * (test ? 1.8 : wd === 1 ? 1.5 : 1);
      if (test) referenceDate = day.date;
    }
    days.push(day);
  }
  return {
    simulated: true,
    days,
    runs,
    reference: { distanceM: 5000, timeMin: BEST_5K, label: '5 km', date: referenceDate },
  };
}
