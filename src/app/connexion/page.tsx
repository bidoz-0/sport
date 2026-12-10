import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { readConfig } from '@/lib/config';
import { isLoggedIn } from '@/lib/server/session';
import { signInWithGoogle } from './actions';

export const metadata: Metadata = { title: 'Connexion · Allure' };
export const dynamic = 'force-dynamic';

const ERRORS: Record<string, string> = {
  compte: 'Ce compte Google n’a pas accès à Allure. Choisis le compte autorisé.',
  google: 'La connexion avec Google n’a pas abouti. Réessaie.',
  config: 'Connexion pas encore configurée sur le serveur (voir docs/mise-en-route.md).',
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  if (await isLoggedIn()) redirect('/');
  const { erreur } = await searchParams;
  const configured = !!readConfig().auth;
  const message = !configured ? ERRORS.config : erreur ? ERRORS[erreur] : undefined;
  return (
    <main className="login">
      <div className="brand">Allure</div>
      <p className="muted">Coach de course à pied. Tu te connectes une fois, l’appli s’en souvient.</p>
      <form action={signInWithGoogle}>
        {message && <p className="err" role="alert">{message}</p>}
        <button className="btn block google" type="submit" disabled={!configured}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z" fill="#4285F4" stroke="none"/><path d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z" fill="#34A853" stroke="none"/><path d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2L6.4 14z" fill="#FBBC05" stroke="none"/><path d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10C7.2 7.7 9.4 6 12 6z" fill="#EA4335" stroke="none"/></svg>
          Continuer avec Google
        </button>
      </form>
    </main>
  );
}
