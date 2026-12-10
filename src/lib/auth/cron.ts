import type { Config } from '../config';

/** Comparaison en temps constant de deux chaînes. */
function safeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const x = enc.encode(a);
  const y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

/** Vercel appelle la tâche planifiée avec « Authorization: Bearer <CRON_SECRET> ». */
export function isCronAuthorized(header: string | null, config: Config): boolean {
  if (!config.cronSecret || !header) return false;
  return safeEqual(header, 'Bearer ' + config.cronSecret);
}
