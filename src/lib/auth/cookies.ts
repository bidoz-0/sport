/** Cookies de session Supabase : invisibles au JavaScript de la page (l'appli ne lit la session que côté serveur),
    HTTPS seulement en production, gardés 400 jours (valeur par défaut de @supabase/ssr) : on reste connecté. */
export const authCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
});
