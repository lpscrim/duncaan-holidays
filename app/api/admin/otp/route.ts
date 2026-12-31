import { NextRequest, NextResponse } from "next/server";
import { compare } from "bcryptjs";
import { Resend } from "resend";
import { prisma } from "@/lib/prisma";
import {
  MAX_OTP_TRIES,
  buildLoginIdentity,
  clearLoginFailures,
  clearOtpTries,
  isLoginLocked,
  recordLoginFailure,
  takeOtpTry,
} from "@/lib/loginRateLimit";
import {
  OTP_COOKIE,
  TRUSTED_COOKIE,
  CODE_TTL_MS,
  TRUSTED_TTL_MS,
  sign,
  verify,
  generateCode,
  hashCode,
  codesMatch,
  isTrusted,
  cookieOptions,
  type OtpState,
} from "@/lib/adminOtp";

export const runtime = "nodejs";

async function sendCode(email: string, code: string): Promise<boolean> {
  if (!process.env.RESEND_API_KEY) {
    console.error("[admin 2FA] RESEND_API_KEY not set — cannot send code");
    return false;
  }
  const resend = new Resend(process.env.RESEND_API_KEY);
  const from = process.env.CONTACT_FROM_EMAIL ?? "Website <onboarding@resend.dev>";
  const { error } = await resend.emails.send({
    from,
    to: [email],
    subject: `Your admin sign-in code: ${code}`,
    html: `<div style="font-family:sans-serif;max-width:480px;margin:0 auto;color:#111">
      <h1 style="font-size:20px">Admin sign-in code</h1>
      <p style="color:#555">Enter this code to finish signing in. It expires in 10 minutes.</p>
      <p style="font-size:32px;font-weight:700;letter-spacing:6px;margin:24px 0">${code}</p>
      <p style="color:#888;font-size:13px">If you didn't try to sign in, you can ignore this email.</p>
    </div>`,
  });
  if (error) {
    console.error("[admin 2FA] Resend error:", error.name, error.message);
    return false;
  }
  return true;
}

/** Verify email + password with the same rules as NextAuth authorize. */
async function checkPassword(
  email: string,
  password: string,
  request: NextRequest,
): Promise<"ok" | "locked" | "bad"> {
  const identity = buildLoginIdentity(email, request);
  try {
    if (await isLoginLocked(identity)) return "locked";
  } catch (err) {
    console.error("[admin 2FA] lock check failed:", err);
  }
  let ok = false;
  try {
    const found = await prisma.adminUser.findUnique({ where: { email } });
    ok = !!found && (await compare(password, found.password));
  } catch (err) {
    console.error("[admin 2FA] password check failed:", err);
    return "bad";
  }
  try {
    if (ok) await clearLoginFailures(identity);
    else await recordLoginFailure(identity);
  } catch (err) {
    console.error("[admin 2FA] rate-limit update failed:", err);
  }
  return ok ? "ok" : "bad";
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const action = typeof body?.action === "string" ? body.action : "start";

  if (!email || !password) {
    return NextResponse.json({ error: "Missing email or password" }, { status: 400 });
  }

  const pw = await checkPassword(email, password, request);
  if (pw === "locked") {
    return NextResponse.json({ error: "too_many_attempts" }, { status: 429 });
  }
  if (pw === "bad") {
    // Same message whether the email exists or not.
    return NextResponse.json({ error: "invalid_credentials" }, { status: 401 });
  }

  const trusted = isTrusted(request.cookies.get(TRUSTED_COOKIE)?.value, email);

  // ── start: password is right. Trusted browser skips the code. ───────────────
  if (action === "start") {
    if (trusted) return NextResponse.json({ ready: true });
    const code = generateCode();
    if (!(await sendCode(email, code))) {
      return NextResponse.json({ error: "send_failed" }, { status: 502 });
    }
    const state: OtpState = { email, hash: hashCode(email, code), exp: Date.now() + CODE_TTL_MS };
    const res = NextResponse.json({ otpRequired: true });
    res.cookies.set(OTP_COOKIE, sign("otp", state), cookieOptions(CODE_TTL_MS));
    return res;
  }

  // ── verify: check the code, then trust this browser for 7 days. ─────────────
  if (action === "verify") {
    if (trusted) return NextResponse.json({ ready: true });
    const code = typeof body?.code === "string" ? body.code.trim() : "";
    if (!/^\d{6}$/.test(code)) {
      return NextResponse.json({ error: "Enter the 6-digit code." }, { status: 400 });
    }
    const state = verify<OtpState>("otp", request.cookies.get(OTP_COOKIE)?.value);
    const clearOtp = { ...cookieOptions(CODE_TTL_MS), maxAge: 0 };
    if (!state || state.exp < Date.now() || state.email.toLowerCase() !== email.toLowerCase()) {
      const res = NextResponse.json({ error: "Your code has expired. Request a new one." }, { status: 400 });
      res.cookies.set(OTP_COOKIE, "", clearOtp);
      return res;
    }

    let tries: number;
    try {
      tries = await takeOtpTry(email);
    } catch (err) {
      // Without a count the limit can't be enforced, so don't check the code at all.
      console.error("[admin 2FA] could not count the try:", err);
      return NextResponse.json({ error: "Could not check the code. Try again shortly." }, { status: 500 });
    }
    if (tries > MAX_OTP_TRIES) {
      return NextResponse.json({ error: "too_many_attempts" }, { status: 429 });
    }
    if (!codesMatch(hashCode(email, code), state.hash)) {
      return NextResponse.json(
        { error: `Incorrect code. Tries left: ${MAX_OTP_TRIES - tries}.` },
        { status: 401 },
      );
    }
    await clearOtpTries(email).catch((err) => {
      console.error("[admin 2FA] could not clear the tries:", err);
    });
    const res = NextResponse.json({ ready: true });
    res.cookies.set(OTP_COOKIE, "", clearOtp);
    res.cookies.set(TRUSTED_COOKIE, sign("trusted", { email, exp: Date.now() + TRUSTED_TTL_MS }), cookieOptions(TRUSTED_TTL_MS));
    return res;
  }

  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}
