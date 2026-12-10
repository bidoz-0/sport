'use server';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { readConfig } from '@/lib/config';
import { authClient } from '@/lib/server/supabase-auth';

/** Origine publique de l'appli (Vercel passe derrière un proxy : on lit les en-têtes transmis). */
async function origin(): Promise<string> {
  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost:3000';
  const proto = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https');
  return proto + '://' + host;
}

export async function signInWithGoogle(): Promise<void> {
  const config = readConfig();
  if (!config.auth) redirect('/connexion?erreur=config');
  const supabase = await authClient(config.auth);
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: (await origin()) + '/auth/callback', queryParams: { prompt: 'select_account' } },
  });
  if (error || !data.url) redirect('/connexion?erreur=google');
  redirect(data.url);
}

export async function logout(): Promise<void> {
  const config = readConfig();
  if (config.auth) await (await authClient(config.auth)).auth.signOut();
  redirect('/connexion');
}
