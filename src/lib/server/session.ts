import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { readConfig } from '../config';
import { SESSION_COOKIE, verifySessionToken } from '../auth/session';

/** Vérifie la session côté serveur (le proxy ne suffit pas : chaque page et chaque action la revérifie). */
export async function isLoggedIn(): Promise<boolean> {
  const config = readConfig();
  if (!config.auth) return false;
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return verifySessionToken(token, config.auth.secret);
}

export async function requireSession(): Promise<void> {
  if (!(await isLoggedIn())) redirect('/connexion');
}
