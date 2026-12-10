import { describe, expect, it } from 'vitest';
import { readConfig } from '../config';
import { attemptLogin } from './login';
import { verifySessionToken } from './session';

const env = { ALLURE_PASSWORD: 'cheval-batterie-agrafe', ALLURE_SESSION_SECRET: 's'.repeat(40) };
const NOW = Date.UTC(2026, 11, 10);

describe('connexion par mot de passe unique', () => {
  it('le bon mot de passe ouvre une session valide', async () => {
    const r = await attemptLogin('cheval-batterie-agrafe', readConfig(env), NOW);
    expect(r.ok).toBe(true);
    if (r.ok) expect(await verifySessionToken(r.token, env.ALLURE_SESSION_SECRET, NOW)).toBe(true);
  });

  it('un mauvais mot de passe est refusé', async () => {
    expect(await attemptLogin('cheval-batterie', readConfig(env), NOW)).toEqual({ ok: false, reason: 'mauvais' });
    expect(await attemptLogin('', readConfig(env), NOW)).toEqual({ ok: false, reason: 'mauvais' });
  });

  it('sans mot de passe configuré, personne n’entre', async () => {
    expect(await attemptLogin('', readConfig({}), NOW)).toEqual({ ok: false, reason: 'ferme' });
    expect(await attemptLogin('n’importe quoi', readConfig({}), NOW)).toEqual({ ok: false, reason: 'ferme' });
  });
});
