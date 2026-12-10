/* Retour de Google : échange le code contre une session, puis ne garde la session que pour le compte autorisé. */
import { NextResponse } from 'next/server';
import { isAllowed } from '@/lib/auth/access';
import { readConfig } from '@/lib/config';
import { authClient, toAuthUser } from '@/lib/server/supabase-auth';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const back = (q: string) => NextResponse.redirect(new URL('/connexion' + q, url.origin));
  const config = readConfig();
  const code = url.searchParams.get('code');
  if (!config.auth) return back('?erreur=config');
  if (!code) return back('?erreur=google');

  const supabase = await authClient(config.auth);
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return back('?erreur=google');
  if (!isAllowed(toAuthUser(data.user), config)) {
    await supabase.auth.signOut();
    return back('?erreur=compte');
  }
  return NextResponse.redirect(new URL('/', url.origin));
}
