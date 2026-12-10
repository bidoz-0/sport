'use server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { attemptLogin } from '@/lib/auth/login';
import { SESSION_COOKIE, SESSION_DAYS } from '@/lib/auth/session';
import { readConfig } from '@/lib/config';

export type LoginState = { error: string } | null;

const MESSAGES = {
  mauvais: 'Mot de passe incorrect.',
  ferme: 'Accès fermé : le mot de passe n’est pas encore configuré sur le serveur (variables ALLURE_PASSWORD et ALLURE_SESSION_SECRET).',
};

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const input = String(form.get('password') ?? '');
  const r = await attemptLogin(input, readConfig());
  if (!r.ok) {
    // Ralentit les essais à la chaîne (pas de compteur : l'offre gratuite n'a pas de stockage partagé simple).
    await new Promise(res => setTimeout(res, 1000));
    return { error: MESSAGES[r.reason] };
  }
  (await cookies()).set(SESSION_COOKIE, r.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DAYS * 24 * 3600,
  });
  redirect('/');
}

export async function logout(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
  redirect('/connexion');
}
