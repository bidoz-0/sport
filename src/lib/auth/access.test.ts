import { describe, expect, it } from 'vitest';
import { readConfig } from '../config';
import { isAllowed } from './access';

const config = readConfig({ SUPABASE_URL: 'https://abc.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'p', ALLOWED_EMAIL: 'coureur@gmail.com' });

describe('accès réservé au coureur', () => {
  it('son compte Google entre, quelle que soit la casse', () => {
    expect(isAllowed({ email: 'Coureur@Gmail.com', email_verified: true }, config)).toBe(true);
  });
  it('un autre compte Google est refusé', () => {
    expect(isAllowed({ email: 'quelquun@gmail.com', email_verified: true }, config)).toBe(false);
  });
  it('un e-mail non vérifié est refusé', () => {
    expect(isAllowed({ email: 'coureur@gmail.com', email_verified: false }, config)).toBe(false);
  });
  it('sans utilisateur, ou sans configuration, personne n’entre', () => {
    expect(isAllowed(null, config)).toBe(false);
    expect(isAllowed({ email: 'coureur@gmail.com', email_verified: true }, readConfig({}))).toBe(false);
  });
});
