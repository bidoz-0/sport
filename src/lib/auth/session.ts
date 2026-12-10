/* Session de l'appli : un seul utilisateur, un seul mot de passe (SPEC.md §5).
   Le jeton est « expiration.signature », signé en HMAC-SHA256 avec ALLURE_SESSION_SECRET.
   Web Crypto uniquement : tourne aussi bien dans le proxy que dans les routes serveur. */

export const SESSION_COOKIE = 'allure_session';
export const SESSION_DAYS = 30;
const DAY_MS = 24 * 3600 * 1000;
const enc = new TextEncoder();

async function hmac(secret: string, message: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(message)));
}

function toBase64Url(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Comparaison en temps constant de deux chaînes. */
export function safeEqual(a: string, b: string): boolean {
  const x = enc.encode(a);
  const y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

const payload = (expires: number) => 'allure-session.' + expires;

export async function createSessionToken(secret: string, now = Date.now()): Promise<string> {
  const expires = now + SESSION_DAYS * DAY_MS;
  return expires + '.' + toBase64Url(await hmac(secret, payload(expires)));
}

export async function verifySessionToken(token: string | undefined, secret: string, now = Date.now()): Promise<boolean> {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [exp, sig] = parts as [string, string];
  if (!/^\d+$/.test(exp) || !sig) return false;
  const expires = Number(exp);
  if (expires < now) return false;
  return safeEqual(sig, toBase64Url(await hmac(secret, payload(expires))));
}
