import 'server-only';
import { redirect } from 'next/navigation';
import { isAllowed } from '../auth/access';
import { readConfig } from '../config';
import { authClient, toAuthUser } from './supabase-auth';

/** Vérifie la session côté serveur (le proxy ne suffit pas : chaque page et chaque action la revérifie). */
export async function isLoggedIn(): Promise<boolean> {
  const config = readConfig();
  if (!config.auth) return false;
  const { data } = await (await authClient(config.auth)).auth.getUser();
  return isAllowed(toAuthUser(data.user), config);
}

export async function requireSession(): Promise<void> {
  if (!(await isLoggedIn())) redirect('/connexion');
}
