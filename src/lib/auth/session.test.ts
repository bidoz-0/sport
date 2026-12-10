import { describe, expect, it } from 'vitest';
import { createSessionToken, verifySessionToken, SESSION_DAYS } from './session';

const SECRET = 'un-secret-de-test-assez-long-pour-hmac-0123456789';
const NOW = Date.UTC(2026, 11, 10, 8, 0);
const DAY = 24 * 3600 * 1000;

describe('jeton de session', () => {
  it('un jeton fraîchement créé est valide', async () => {
    const token = await createSessionToken(SECRET, NOW);
    expect(await verifySessionToken(token, SECRET, NOW + 1000)).toBe(true);
  });

  it('expire au bout de 30 jours', async () => {
    expect(SESSION_DAYS).toBe(30);
    const token = await createSessionToken(SECRET, NOW);
    expect(await verifySessionToken(token, SECRET, NOW + 29 * DAY)).toBe(true);
    expect(await verifySessionToken(token, SECRET, NOW + 30 * DAY + 1)).toBe(false);
  });

  it('refuse un jeton signé avec un autre secret', async () => {
    const token = await createSessionToken('un-autre-secret-tout-aussi-long-0123456789', NOW);
    expect(await verifySessionToken(token, SECRET, NOW)).toBe(false);
  });

  it('refuse un jeton dont on a repoussé la date d’expiration', async () => {
    const token = await createSessionToken(SECRET, NOW);
    const [, sig] = token.split('.');
    const forged = String(NOW + 365 * DAY) + '.' + sig;
    expect(await verifySessionToken(forged, SECRET, NOW)).toBe(false);
  });

  it('refuse les jetons absents ou malformés', async () => {
    for (const t of [undefined, '', 'abc', '.', '123.', 'x.y.z', 'NaN.abc'])
      expect(await verifySessionToken(t, SECRET, NOW)).toBe(false);
  });
});
