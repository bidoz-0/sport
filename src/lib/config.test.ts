import { describe, expect, it } from 'vitest';
import { readConfig } from './config';

const SB = { SUPABASE_URL: 'https://abc.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_x', SUPABASE_SECRET_KEY: 'sb_secret_x' };

describe('configuration lue dans les variables d’environnement', () => {
  it('sans aucune variable : rien n’est branché et l’accès est fermé', () => {
    const c = readConfig({});
    expect(c.auth).toBeNull();
    expect(c.supabase).toBeNull();
    expect(c.intervals).toBeNull();
    expect(c.gemini).toBeNull();
    expect(c.cronSecret).toBeNull();
  });

  it('Supabase et l’e-mail autorisé fournis : connexion Google configurée', () => {
    const c = readConfig({ ...SB, ALLOWED_EMAIL: 'Coureur@Gmail.com ' });
    expect(c.auth).toEqual({ url: SB.SUPABASE_URL, publishableKey: SB.SUPABASE_PUBLISHABLE_KEY, allowedEmails: ['coureur@gmail.com'] });
  });

  it('sans e-mail autorisé, l’accès reste fermé et le problème est signalé', () => {
    const c = readConfig(SB);
    expect(c.auth).toBeNull();
    expect(c.problems).toContain('Il manque ALLOWED_EMAIL : personne ne peut se connecter.');
  });

  it('accepte plusieurs e-mails séparés par des virgules', () => {
    expect(readConfig({ ...SB, ALLOWED_EMAIL: 'a@x.fr, b@y.fr' }).auth?.allowedEmails).toEqual(['a@x.fr', 'b@y.fr']);
  });

  it('les données Supabase ne sont branchées qu’avec l’URL et la clé secrète', () => {
    expect(readConfig({ SUPABASE_URL: SB.SUPABASE_URL }).supabase).toBeNull();
    expect(readConfig({ SUPABASE_URL: SB.SUPABASE_URL, SUPABASE_SECRET_KEY: 'k' }).supabase).toEqual({ url: SB.SUPABASE_URL, secretKey: 'k' });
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
