/* Forme du jour : garde-fous 4 (douleur) et 5 (HRV ou sommeil très mauvais). */
import { formatHours } from './format';

export interface DayMetrics {
  date: string;
  /** Sommeil de la nuit, en heures. */
  sleep: number;
  /** HRV de la nuit, en ms. */
  hrv: number;
  /** FC de repos, en bpm. */
  rhr: number;
  /** Charge d'entraînement de la journée. */
  load?: number;
  /** Douleur signalée par le coureur. */
  pain?: boolean;
}

export type Verdict = 'pret' | 'prudence' | 'repos';

export type Cause = 'douleur' | 'hrv' | 'sommeil' | 'charge';

export interface Readiness {
  verdict: Verdict;
  /** Ce qui a fait baisser le verdict (absent si prêt). */
  cause?: Cause;
  reason: string;
  hrv: number;
  /** Normale HRV sur 28 jours (NaN si historique insuffisant). */
  hrvMean: number;
  /** Écart à la normale, en écarts-types (0 si historique insuffisant). */
  hrvZ: number;
  sleep: number;
  /** Sommeil moyen des 7 dernières nuits. */
  sleep7: number;
  /** Charge des 7 derniers jours rapportée à celle des 28 derniers. */
  ratio: number;
  rhr: number;
}

const HRV_WINDOW = 28;
/** En dessous de 7 jours d'historique, la normale HRV n'est pas fiable. */
const MIN_HRV_HISTORY = 7;
const HRV_Z_REST = -2;
const HRV_Z_CAUTION = -1;
const SLEEP_REST_H = 5;
const SLEEP_CAUTION_H = 6.3;
const LOAD_RATIO_CAUTION = 1.3;

const mean = (xs: number[]) => xs.reduce((a, x) => a + x, 0) / xs.length;

/** Verdict du jour idx (par défaut le dernier), à partir des jours qui précèdent. */
export function readiness(days: DayMetrics[], idx = days.length - 1): Readiness {
  const today = days[idx]!;
  const win = days.slice(Math.max(0, idx - HRV_WINDOW), idx);
  const week = days.slice(Math.max(0, idx - 7), idx);

  const hrvKnown = win.length >= MIN_HRV_HISTORY;
  const hrvMean = hrvKnown ? mean(win.map(d => d.hrv)) : NaN;
  const sd = hrvKnown ? Math.sqrt(mean(win.map(d => (d.hrv - hrvMean) ** 2))) || 1 : 1;
  const z = hrvKnown ? (today.hrv - hrvMean) / sd : 0;
  const sleep7 = week.length ? mean(week.map(d => d.sleep)) : today.sleep;
  const atl = week.length ? mean(week.map(d => d.load ?? 0)) : 0;
  const ctl = win.length ? mean(win.map(d => d.load ?? 0)) : 0;
  const ratio = ctl ? atl / ctl : 1;
  const hrvText = Math.round(today.hrv) + ' ms pour ' + Math.round(hrvMean);

  let verdict: Verdict = 'pret';
  let cause: Cause | undefined;
  let reason = 'HRV, sommeil et charge dans ta normale.';
  if (today.pain) {
    verdict = 'repos';
    cause = 'douleur';
    reason = 'Douleur signalée : pas d’intensité tant qu’elle persiste. Si elle dure plus de quelques jours, consulte un médecin ou un kiné.';
  } else if (z < HRV_Z_REST || today.sleep < SLEEP_REST_H) {
    verdict = 'repos';
    cause = today.sleep < SLEEP_REST_H ? 'sommeil' : 'hrv';
    reason = (today.sleep < SLEEP_REST_H ? 'Nuit de ' + formatHours(today.sleep) : 'HRV très basse (' + hrvText + ')') + ' : récupération aujourd’hui.';
  } else if (z < HRV_Z_CAUTION || today.sleep < SLEEP_CAUTION_H || ratio > LOAD_RATIO_CAUTION) {
    verdict = 'prudence';
    cause = z < HRV_Z_CAUTION ? 'hrv' : today.sleep < SLEEP_CAUTION_H ? 'sommeil' : 'charge';
    reason = z < HRV_Z_CAUTION ? 'HRV sous ta normale (' + hrvText + ') : intensité retirée.'
      : today.sleep < SLEEP_CAUTION_H ? 'Nuit courte (' + formatHours(today.sleep) + ') : intensité retirée.'
      : 'Charge des 7 derniers jours élevée (×' + ratio.toFixed(2).replace('.', ',') + ') : intensité retirée.';
  }
  return { verdict, cause, reason, hrv: today.hrv, hrvMean, hrvZ: z, sleep: today.sleep, sleep7, ratio, rhr: today.rhr };
}
