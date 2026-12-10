import { describe, expect, it } from 'vitest';
import { readConfig } from './config';

const SECRET = 'x'.repeat(32);

describe('configuration lue dans les variables d’environnement', () => {
  it('sans aucune variable : rien n’est branché et l’accès est fermé', () => {
    const c = readConfig({});
    expect(c.auth).toBeNull();
    expect(c.supabase).toBeNull();
    expect(c.intervals).toBeNull();
    expect(c.gemini).toBeNull();
    expect(c.cronSecret).toBeNull();
  });

  it('mot de passe et secret de session fournis : accès configuré', () => {
    const c = readConfig({ ALLURE_PASSWORD: 'cheval-batterie-agrafe', ALLURE_SESSION_SECRET: SECRET });
    expect(c.auth).toEqual({ password: 'cheval-batterie-agrafe', secret: SECRET });
  });

  it('refuse un secret de session de moins de 32 caractères ou un mot de passe de moins de 12', () => {
    expect(readConfig({ ALLURE_PASSWORD: 'cheval-batterie-agrafe', ALLURE_SESSION_SECRET: 'court' }).auth).toBeNull();
    expect(readConfig({ ALLURE_PASSWORD: 'court', ALLURE_SESSION_SECRET: SECRET }).auth).toBeNull();
    expect(readConfig({ ALLURE_PASSWORD: 'court', ALLURE_SESSION_SECRET: SECRET }).problems).toContain(
      'ALLURE_PASSWORD doit faire au moins 12 caractères.',
    );
  });

  it('Supabase n’est branché qu’avec l’URL et la clé serveur', () => {
    expect(readConfig({ SUPABASE_URL: 'https://abc.supabase.co' }).supabase).toBeNull();
    expect(readConfig({ SUPABASE_URL: 'https://abc.supabase.co', SUPABASE_SECRET_KEY: 'k' }).supabase)
      .toEqual({ url: 'https://abc.supabase.co', secretKey: 'k' });
  });

  it('intervals.icu n’est branché qu’avec la clé et l’identifiant d’athlète', () => {
    expect(readConfig({ INTERVALS_API_KEY: 'k' }).intervals).toBeNull();
    expect(readConfig({ INTERVALS_API_KEY: 'k', INTERVALS_ATHLETE_ID: 'i123' }).intervals).toEqual({ apiKey: 'k', athleteId: 'i123' });
  });

  it('Gemini et la tâche du matin', () => {
    const c = readConfig({ GEMINI_API_KEY: 'g', CRON_SECRET: 'c'.repeat(16) });
    expect(c.gemini).toEqual({ apiKey: 'g' });
    expect(c.cronSecret).toBe('c'.repeat(16));
  });

  it('une variable vide compte comme absente', () => {
    expect(readConfig({ GEMINI_API_KEY: '  ' }).gemini).toBeNull();
  });
});
