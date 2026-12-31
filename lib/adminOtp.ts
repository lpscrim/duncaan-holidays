import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

/**
 * Email one-time-code (second factor) for the admin login.
 *
 * NextAuth verifies the password; this adds a 6-digit code emailed to the admin.
 * State lives in signed, httpOnly cookies:
 *   • admin_otp — the pending challenge (hashed code + expiry), ~10 min
 *   • admin_2fa — "this browser already passed 2FA for <email>", ~7 days
 *
 * Tries are counted in the LoginAttempt table (see takeOtpTry in loginRateLimit.ts),
 * so they can't be reset from the browser.
 *
 * Signed with the NextAuth secret (already server-only), so there is no new env
 * var to set. `authorize` requires a valid admin_2fa cookie, so knowing the
 * password alone is not enough to get a session.
 */

export const OTP_COOKIE = "admin_otp";
export const TRUSTED_COOKIE = "admin_2fa";

export const CODE_TTL_MS = 10 * 60 * 1000;
export const TRUSTED_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function signingKey(): Buffer {
  const secret = process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET;
  if (!secret) throw new Error("NEXTAUTH_SECRET / AUTH_SECRET is not set");
  return createHmac("sha256", secret).update("admin-otp-v1").digest();
}

/** What a signed cookie is for. Part of the signature, so one kind can't be used as the other. */
type Purpose = "otp" | "trusted";

function mac(purpose: Purpose, body: string): Buffer {
  return createHmac("sha256", signingKey()).update(`${purpose}.${body}`).digest();
}

export function sign(purpose: Purpose, payload: Record<string, unknown>): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${mac(purpose, body).toString("base64url")}`;
}

export function verify<T = Record<string, unknown>>(
  purpose: Purpose,
  token: string | undefined | null,
): T | null {
  if (!token || !token.includes(".")) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  const expected = mac(purpose, body);
  let given: Buffer;
  try {
    given = Buffer.from(signature, "base64url");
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

export type OtpState = { email: string; hash: string; exp: number };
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
  const state = verify<TrustedState>("trusted", cookieValue);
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
