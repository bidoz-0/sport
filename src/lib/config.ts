/* Configuration de l'appli, lue dans les variables d'environnement (jamais dans le repo : il est public).
   Liste et rôle de chaque variable : .env.example et docs/mise-en-route.md. */

export interface Config {
  /** Accès par mot de passe unique. null = accès fermé (fail closed). */
  auth: { password: string; secret: string } | null;
  supabase: { url: string; secretKey: string } | null;
  intervals: { apiKey: string; athleteId: string } | null;
  gemini: { apiKey: string } | null;
  /** Secret attendu par la tâche du matin (Vercel l'envoie en en-tête Authorization). */
  cronSecret: string | null;
  /** Variables présentes mais refusées, à afficher dans les réglages. */
  problems: string[];
}

export const MIN_PASSWORD = 12;
export const MIN_SECRET = 32;

type Env = Record<string, string | undefined>;

export function readConfig(env: Env = process.env): Config {
  const get = (k: string) => {
    const v = env[k]?.trim();
    return v ? v : null;
  };
  const problems: string[] = [];

  const password = get('ALLURE_PASSWORD');
  const secret = get('ALLURE_SESSION_SECRET');
  if (password && password.length < MIN_PASSWORD) problems.push(`ALLURE_PASSWORD doit faire au moins ${MIN_PASSWORD} caractères.`);
  if (secret && secret.length < MIN_SECRET) problems.push(`ALLURE_SESSION_SECRET doit faire au moins ${MIN_SECRET} caractères.`);
  const authOk = password && secret && password.length >= MIN_PASSWORD && secret.length >= MIN_SECRET;

  const sbUrl = get('SUPABASE_URL');
  const sbKey = get('SUPABASE_SECRET_KEY');
  const ivKey = get('INTERVALS_API_KEY');
  const ivId = get('INTERVALS_ATHLETE_ID');
  const gemini = get('GEMINI_API_KEY');

  return {
    auth: authOk ? { password: password!, secret: secret! } : null,
    supabase: sbUrl && sbKey ? { url: sbUrl, secretKey: sbKey } : null,
    intervals: ivKey && ivId ? { apiKey: ivKey, athleteId: ivId } : null,
    gemini: gemini ? { apiKey: gemini } : null,
    cronSecret: get('CRON_SECRET'),
    problems,
  };
}
