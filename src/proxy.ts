/* Avant chaque page : rafraîchit la session Supabase (elle dure tant qu'on ouvre l'appli) et renvoie
   vers la connexion si le compte n'est pas celui du coureur. Les pages et les actions revérifient côté serveur. */
import { createServerClient } from '@supabase/ssr';
import { authCookieOptions } from '@/lib/auth/cookies';
import { NextResponse, type NextRequest } from 'next/server';
import { isAllowed } from '@/lib/auth/access';
import { readConfig } from '@/lib/config';

export async function proxy(request: NextRequest) {
  const config = readConfig();
  if (!config.auth) return NextResponse.redirect(new URL('/connexion', request.url));

  let response = NextResponse.next({ request });
  const supabase = createServerClient(config.auth.url, config.auth.publishableKey, {
    cookieOptions: authCookieOptions(),
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list, headers) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });
  const { data } = await supabase.auth.getUser();
  const user = data.user ? { email: data.user.email, email_verified: !!data.user.email_confirmed_at } : null;
  if (!isAllowed(user, config)) {
    const to = NextResponse.redirect(new URL('/connexion', request.url));
    response.cookies.getAll().forEach(c => to.cookies.set(c));
    return to;
  }
  return response;
}

export const config = {
  // Tout sauf : la connexion et son retour, la tâche du matin (protégée par CRON_SECRET), les fichiers statiques et le manifeste.
  matcher: ['/((?!connexion|auth/callback|api/cron|_next/static|_next/image|icon.svg|favicon.ico|manifest.webmanifest).*)'],
};
