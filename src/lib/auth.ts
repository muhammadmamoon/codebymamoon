/**
 * Admin session: a signed, expiring cookie. Uses Web Crypto only, so it runs in middleware (edge) and in Node.
 * Login: the hard-coded admin email below + a password checked against a salted PBKDF2 hash (the password itself
 * is never stored in the code). Env: ADMIN_SESSION_SECRET (≥ 32 random chars, signs the cookie) is still required.
 * To change the password, generate a new salt/hash:
 *   node -e "const c=require('crypto'),s=c.randomBytes(16).toString('hex');console.log(s,c.pbkdf2Sync('NEW_PASSWORD',Buffer.from(s,'hex'),210000,32,'sha256').toString('hex'))"
 */
export const ADMIN_EMAIL = 'muhammadmamoon771@gmail.com';
const PW_SALT = 'de34d49f93c80742a3da5cdab9fb1d03';
const PW_HASH = '09fa0041f5d1fb1645c21dcfb04920fb18d48dc5c21e3a798282b517e26a5fc6';
const PW_ITERATIONS = 210_000;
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
  return Boolean(secret());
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

function hex(buf: ArrayBuffer) {
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

async function pbkdf2(password: string) {
  const salt = new Uint8Array(PW_SALT.match(/../g)!.map((h) => parseInt(h, 16)));
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PW_ITERATIONS }, key, 256));
}

/** Checks the submitted email + password against the hard-coded admin credentials (constant-time comparisons). */
export async function checkCredentials(email: string, password: string) {
  if (!secret()) return false;
  const emailOk = safeEqual(email.trim().toLowerCase(), ADMIN_EMAIL);
  const pwOk = safeEqual(await pbkdf2(password), PW_HASH);
  return emailOk && pwOk;
}
