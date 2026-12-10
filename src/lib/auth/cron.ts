import type { Config } from '../config';
import { safeEqual } from './session';

/** Vercel appelle la tâche planifiée avec « Authorization: Bearer <CRON_SECRET> ». */
export function isCronAuthorized(header: string | null, config: Config): boolean {
  if (!config.cronSecret || !header) return false;
  return safeEqual(header, 'Bearer ' + config.cronSecret);
}
