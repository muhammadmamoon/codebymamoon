/**
 * Admin session: a signed, expiring cookie. Uses Web Crypto only, so it runs in middleware (edge) and in Node.
 * Env: ADMIN_PASSWORD (the login password) and ADMIN_SESSION_SECRET (≥ 32 random chars, signs the cookie).
 */
export const SESSION_COOKIE = 'cbm_admin';
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

const enc = new TextEncoder();

function b64url(buf: ArrayBuffer) {
  let s = '';
  new Uint8Array(buf).forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function secret() {
  const s = process.env.ADMIN_SESSION_SECRET;
  return s && s.length >= 32 ? s : null;
}

export function adminConfigured() {
  return Boolean(secret() && process.env.ADMIN_PASSWORD);
}

async function sign(data: string) {
  const s = secret();
  if (!s) throw new Error('ADMIN_SESSION_SECRET missing or shorter than 32 characters');
  const key = await crypto.subtle.importKey('raw', enc.encode(s), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}

/** Constant-time string comparison. */
export function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function createSessionToken() {
  const exp = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE;
  return `${exp}.${await sign(`admin.${exp}`)}`;
}

export async function verifySessionToken(token: string | undefined | null) {
  if (!token || !secret()) return false;
  const [expStr, sig] = token.split('.');
  const exp = Number(expStr);
  if (!exp || !sig || exp < Date.now() / 1000) return false;
  return safeEqual(sig, await sign(`admin.${exp}`));
}

/** Compares a submitted password with ADMIN_PASSWORD via HMAC digests (constant time, length-independent). */
export async function checkPassword(input: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || !secret()) return false;
  const [a, b] = await Promise.all([sign(`pw.${input}`), sign(`pw.${expected}`)]);
  return safeEqual(a, b);
}
