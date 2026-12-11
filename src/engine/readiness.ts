/* Forme du jour : garde-fous 4 (douleur) et 5 (HRV ou sommeil très mauvais).
   HRV : logarithme de la RMSSD (lnRMSSD), comparé à la normale des 28 jours précédents.
   Règles tirées de Kiviniemi et al. 2007 (nuit sous la moyenne − 1 écart-type → pas d'intensité)
   et des recommandations de l'AIS 2023 (moyenne glissante sur 7 jours, plus petit changement notable = 0,5 écart-type).
   Voir docs/fondements-entrainement.md. */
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

export type Cause = 'douleur' | 'hrv' | 'sommeil';

export interface Readiness {
  verdict: Verdict;
  /** Ce qui a fait baisser le verdict (absent si prêt). */
  cause?: Cause;
  reason: string;
  hrv: number;
  /** Normale HRV sur 28 jours (NaN si historique insuffisant). */
  hrvMean: number;
  /** Écart de la nuit à la normale, en écarts-types du log (0 si historique insuffisant). */
  hrvZ: number;
  /** Écart de la moyenne glissante sur 7 jours à la normale, en écarts-types du log (0 si historique insuffisant). */
  hrvRollingZ: number;
  sleep: number;
  /** Sommeil moyen des 7 dernières nuits. */
  sleep7: number;
  /** Charge des 7 derniers jours rapportée à celle des 28 derniers. Affichée à titre indicatif, sans effet sur le verdict. */
  ratio: number;
  rhr: number;
}

const HRV_WINDOW = 28;
/** En dessous de 7 jours d'historique, la normale HRV n'est pas fiable. */
const MIN_HRV_HISTORY = 7;
const HRV_Z_REST = -2;
const HRV_Z_CAUTION = -1;
/** Plus petit changement notable de la moyenne glissante (AIS 2023). */
const HRV_ROLLING_Z_CAUTION = -0.5;
const HRV_ROLLING_DAYS = 7;
const SLEEP_REST_H = 5;
const SLEEP_CAUTION_H = 6.3;

/** Une HRV à 0 ou absente est une mesure manquante : on l'ignore (le logarithme donnerait −∞ ou NaN). */
const hasHrv = (d: DayMetrics) => Number.isFinite(d.hrv) && d.hrv > 0;
const mean = (xs: number[]) => xs.reduce((a, x) => a + x, 0) / xs.length;

/** Verdict du jour idx (par défaut le dernier), à partir des jours qui précèdent. */
export function readiness(days: DayMetrics[], idx = days.length - 1): Readiness {
  const today = days[idx];
  if (!today) throw new RangeError('readiness : aucun jour de mesures pour ce rang.');
  const win = days.slice(Math.max(0, idx - HRV_WINDOW), idx).filter(hasHrv);
  const week = days.slice(Math.max(0, idx - 7), idx);

  const hrvKnown = win.length >= MIN_HRV_HISTORY;
  const lnWin = win.map(d => Math.log(d.hrv));
  const lnMean = hrvKnown ? mean(lnWin) : NaN;
  const sd = hrvKnown ? Math.sqrt(mean(lnWin.map(x => (x - lnMean) ** 2))) || 1 : 1;
  const z = hrvKnown && hasHrv(today) ? (Math.log(today.hrv) - lnMean) / sd : 0;
  const rolling = days.slice(Math.max(0, idx - HRV_ROLLING_DAYS + 1), idx + 1).filter(hasHrv).map(d => Math.log(d.hrv));
  const rollingZ = hrvKnown && rolling.length ? (mean(rolling) - lnMean) / sd : 0;
  const hrvMean = hrvKnown ? Math.exp(lnMean) : NaN;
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
  } else if (z < HRV_Z_CAUTION || rollingZ < HRV_ROLLING_Z_CAUTION || today.sleep < SLEEP_CAUTION_H) {
    verdict = 'prudence';
    cause = z < HRV_Z_CAUTION || rollingZ < HRV_ROLLING_Z_CAUTION ? 'hrv' : 'sommeil';
    reason = z < HRV_Z_CAUTION ? 'HRV sous ta normale (' + hrvText + ') : intensité retirée.'
      : rollingZ < HRV_ROLLING_Z_CAUTION ? 'HRV sous ta normale depuis plusieurs jours (moyenne sur 7 jours) : intensité retirée.'
      : 'Nuit courte (' + formatHours(today.sleep) + ') : intensité retirée.';
  }
  return { verdict, cause, reason, hrv: today.hrv, hrvMean, hrvZ: z, hrvRollingZ: rollingZ, sleep: today.sleep, sleep7, ratio, rhr: today.rhr };
}
