import type { Config } from '../config';
import { createSessionToken, safeEqual } from './session';

export type LoginResult = { ok: true; token: string } | { ok: false; reason: 'mauvais' | 'ferme' };

/** Vérifie le mot de passe et rend un jeton de session. Accès fermé tant que le mot de passe n'est pas configuré. */
export async function attemptLogin(input: string, config: Config, now = Date.now()): Promise<LoginResult> {
  if (!config.auth) return { ok: false, reason: 'ferme' };
  if (!safeEqual(input, config.auth.password)) return { ok: false, reason: 'mauvais' };
  return { ok: true, token: await createSessionToken(config.auth.secret, now) };
}
