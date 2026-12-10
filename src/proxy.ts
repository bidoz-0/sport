/* Vérification rapide de la session avant chaque page. Les pages et les actions la revérifient côté serveur. */
import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth/session';
import { readConfig } from '@/lib/config';

export async function proxy(request: NextRequest) {
  const config = readConfig();
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (config.auth && (await verifySessionToken(token, config.auth.secret))) return NextResponse.next();
  return NextResponse.redirect(new URL('/connexion', request.url));
}

export const config = {
  // Tout sauf : la page de connexion, la tâche du matin (protégée par CRON_SECRET), les fichiers statiques et le manifeste.
  matcher: ['/((?!connexion|api/cron|_next/static|_next/image|icon.svg|favicon.ico|manifest.webmanifest).*)'],
};
