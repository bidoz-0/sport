/* Configuration de l'appli, lue dans les variables d'environnement (jamais dans le repo : il est public).
   Liste et rôle de chaque variable : .env.example et docs/mise-en-route.md. */

export interface Config {
  /** Connexion Google via Supabase Auth, réservée aux e-mails autorisés. null = accès fermé (fail closed). */
  auth: { url: string; publishableKey: string; allowedEmails: string[] } | null;
  supabase: { url: string; secretKey: string } | null;
  intervals: { apiKey: string; athleteId: string } | null;
  gemini: { apiKey: string } | null;
  /** Secret attendu par la tâche du matin (Vercel l'envoie en en-tête Authorization). */
  cronSecret: string | null;
  /** Variables présentes mais refusées, à afficher dans les réglages. */
  problems: string[];
}

type Env = Record<string, string | undefined>;

export function readConfig(env: Env = process.env): Config {
  const get = (k: string) => {
    const v = env[k]?.trim();
    return v ? v : null;
  };
  const problems: string[] = [];

  const sbUrl = get('SUPABASE_URL');
  const sbPublishable = get('SUPABASE_PUBLISHABLE_KEY');
  const allowedEmails = (get('ALLOWED_EMAIL') ?? '').split(',').map(e => e.trim().toLowerCase()).filter(Boolean);
  if (sbUrl && sbPublishable && !allowedEmails.length) problems.push('Il manque ALLOWED_EMAIL : personne ne peut se connecter.');

  const sbKey = get('SUPABASE_SECRET_KEY');
  const ivKey = get('INTERVALS_API_KEY');
  const ivId = get('INTERVALS_ATHLETE_ID');
  const gemini = get('GEMINI_API_KEY');

  return {
    auth: sbUrl && sbPublishable && allowedEmails.length ? { url: sbUrl, publishableKey: sbPublishable, allowedEmails } : null,
    supabase: sbUrl && sbKey ? { url: sbUrl, secretKey: sbKey } : null,
    intervals: ivKey && ivId ? { apiKey: ivKey, athleteId: ivId } : null,
    gemini: gemini ? { apiKey: gemini } : null,
    cronSecret: get('CRON_SECRET'),
    problems,
  };
}
