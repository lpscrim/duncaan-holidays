import { prisma } from "@/lib/prisma";

const WINDOW_MS = 15 * 60 * 1000;
const LOCK_MS = 15 * 60 * 1000;
const MAX_FAILURES_PER_EMAIL = 5;
const MAX_FAILURES_PER_IP = 20;
const STALE_MS = 24 * 60 * 60 * 1000;

export type LoginIdentity = {
  emailKey: string;
  ipKey: string | null;
};

export function buildLoginIdentity(email: string, request?: Request): LoginIdentity {
  const forwarded = request?.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = request?.headers.get("x-real-ip")?.trim() || forwarded || null;
  return {
    emailKey: `email:${email.trim().toLowerCase().slice(0, 254)}`,
    ipKey: ip ? `ip:${ip.slice(0, 64)}` : null,
  };
}

export async function isLoginLocked({ emailKey, ipKey }: LoginIdentity) {
  const keys = ipKey ? [emailKey, ipKey] : [emailKey];
  const locked = await prisma.loginAttempt.count({
    where: { key: { in: keys }, lockedUntil: { gt: new Date() } },
  });
  return locked > 0;
}

async function recordFailureForKey(key: string, max: number) {
  const now = new Date();

  // Start a fresh window once the previous one has expired and no lock is active.
  await prisma.loginAttempt.updateMany({
    where: {
      key,
      windowStart: { lt: new Date(now.getTime() - WINDOW_MS) },
      OR: [{ lockedUntil: null }, { lockedUntil: { lte: now } }],
    },
    data: { count: 0, windowStart: now, lockedUntil: null },
  });

  const row = await prisma.loginAttempt.upsert({
    where: { key },
    create: { key, count: 1, windowStart: now },
    update: { count: { increment: 1 } },
  });

  if (row.count >= max) {
    await prisma.loginAttempt.update({
      where: { key },
      data: { lockedUntil: new Date(now.getTime() + LOCK_MS) },
    });
  }
}

export async function recordLoginFailure({ emailKey, ipKey }: LoginIdentity) {
  await recordFailureForKey(emailKey, MAX_FAILURES_PER_EMAIL);
  if (ipKey) await recordFailureForKey(ipKey, MAX_FAILURES_PER_IP);
}

export async function clearLoginFailures({ emailKey }: LoginIdentity) {
  await prisma.loginAttempt.deleteMany({
    where: {
      OR: [
        { key: emailKey },
        { updatedAt: { lt: new Date(Date.now() - STALE_MS) } },
      ],
    },
  });
}

export const MAX_OTP_TRIES = 5;

const otpKey = (email: string) => `otp:${email.trim().toLowerCase().slice(0, 254)}`;

/**
 * Counts one try at an emailed sign-in code and returns the total in this 15-minute window.
 * Call it before checking the code, so simultaneous guesses are all counted. New codes
 * don't reset the count; a correct one does.
 */
export async function takeOtpTry(email: string): Promise<number> {
  const key = otpKey(email);
  const now = new Date();

  await prisma.loginAttempt.updateMany({
    where: { key, windowStart: { lt: new Date(now.getTime() - WINDOW_MS) } },
    data: { count: 0, windowStart: now },
  });

  const row = await prisma.loginAttempt.upsert({
    where: { key },
    create: { key, count: 1, windowStart: now },
    update: { count: { increment: 1 } },
  });
  return row.count;
}

export async function clearOtpTries(email: string) {
  await prisma.loginAttempt.deleteMany({ where: { key: otpKey(email) } });
}
