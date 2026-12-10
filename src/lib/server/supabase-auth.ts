import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { authCookieOptions } from '@/lib/auth/cookies';
import type { User } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import type { AuthUser } from '../auth/access';
import type { Config } from '../config';

/** Client Supabase Auth côté serveur : la session vit dans des cookies httpOnly gérés par @supabase/ssr. */
export async function authClient(auth: NonNullable<Config['auth']>) {
  const store = await cookies();
  return createServerClient(auth.url, auth.publishableKey, {
    cookieOptions: authCookieOptions(),
    cookies: {
      getAll: () => store.getAll(),
      setAll: list => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Appelé depuis un composant serveur : le proxy se charge d'écrire les cookies rafraîchis.
        }
      },
    },
  });
}

export const toAuthUser = (u: User | null): AuthUser | null => (u ? { email: u.email, email_verified: !!u.email_confirmed_at } : null);
