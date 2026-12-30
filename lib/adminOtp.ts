import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

/**
 * Email one-time-code (second factor) for the admin login.
 *
 * NextAuth verifies the password; this adds a 6-digit code emailed to the admin.
 * State lives in signed, httpOnly cookies — never in the database:
 *   • admin_otp — the pending challenge (hashed code + expiry + attempts), ~10 min
 *   • admin_2fa — "this browser already passed 2FA for <email>", ~7 days
 *
 * Signed with the NextAuth secret (already server-only), so there is no new env
 * var to set. `authorize` requires a valid admin_2fa cookie, so knowing the
 * password alone is not enough to get a session.
 */

export const OTP_COOKIE = "admin_otp";
export const TRUSTED_COOKIE = "admin_2fa";

export const CODE_TTL_MS = 10 * 60 * 1000;
export const TRUSTED_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const MAX_ATTEMPTS = 5;

function signingKey(): Buffer {
  const secret = process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET;
  if (!secret) throw new Error("NEXTAUTH_SECRET / AUTH_SECRET is not set");
  return createHmac("sha256", secret).update("admin-otp-v1").digest();
}

export function sign(payload: Record<string, unknown>): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const mac = createHmac("sha256", signingKey()).update(body).digest("base64url");
  return `${body}.${mac}`;
}

export function verify<T = Record<string, unknown>>(token: string | undefined | null): T | null {
  if (!token || !token.includes(".")) return null;
  const [body, mac] = token.split(".");
  if (!body || !mac) return null;
  const expected = createHmac("sha256", signingKey()).update(body).digest();
  let given: Buffer;
  try {
    given = Buffer.from(mac, "base64url");
  } catch {
    return null;
  }
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  try {
    return JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

export function generateCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function hashCode(email: string, code: string): string {
  return createHmac("sha256", signingKey())
    .update(`${email.trim().toLowerCase()}:${code}`)
    .digest("base64url");
}

export function codesMatch(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export type OtpState = { email: string; hash: string; exp: number; attempts: number };
export type TrustedState = { email: string; exp: number };

/** Read one cookie value out of a raw Cookie header (for use where only the header is available). */
export function readCookie(header: string | null | undefined, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === name) return part.slice(idx + 1).trim();
  }
  return undefined;
}

export function isTrusted(cookieValue: string | undefined, email: string): boolean {
  const state = verify<TrustedState>(cookieValue);
  if (!state || state.exp < Date.now()) return false;
  return state.email.trim().toLowerCase() === email.trim().toLowerCase();
}

export function cookieOptions(maxAgeMs: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(maxAgeMs / 1000),
  };
}
