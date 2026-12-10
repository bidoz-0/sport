import { describe, expect, it } from 'vitest';
import { readConfig } from '../config';
import { isCronAuthorized } from './cron';

const SECRET = 'cron-secret-0123456789';

describe('tâche du matin : appel autorisé', () => {
  it('accepte l’en-tête que Vercel envoie', () => {
    expect(isCronAuthorized('Bearer ' + SECRET, readConfig({ CRON_SECRET: SECRET }))).toBe(true);
  });
  it('refuse un autre secret ou pas d’en-tête', () => {
    expect(isCronAuthorized('Bearer autre', readConfig({ CRON_SECRET: SECRET }))).toBe(false);
    expect(isCronAuthorized(null, readConfig({ CRON_SECRET: SECRET }))).toBe(false);
  });
  it('sans CRON_SECRET configuré, personne ne peut la lancer', () => {
    expect(isCronAuthorized('Bearer ', readConfig({}))).toBe(false);
    expect(isCronAuthorized('Bearer null', readConfig({}))).toBe(false);
  });
});
