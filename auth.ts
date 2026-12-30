import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { authConfig } from "./auth.config";
import {
  buildLoginIdentity,
  clearLoginFailures,
  isLoginLocked,
  recordLoginFailure,
} from "@/lib/loginRateLimit";
import { TRUSTED_COOKIE, readCookie, isTrusted } from "@/lib/adminOtp";

class TooManyAttemptsError extends CredentialsSignin {
  code = "too_many_attempts";
}

class OtpRequiredError extends CredentialsSignin {
  code = "otp_required";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        if (!credentials?.email || !credentials?.password) return null;

        const identity = buildLoginIdentity(credentials.email as string, request);

        // Rate-limit storage errors must not take the login page down.
        let locked = false;
        try {
          locked = await isLoginLocked(identity);
        } catch (err) {
          console.error("[auth] rate limit check failed:", err);
        }
        if (locked) throw new TooManyAttemptsError();

        let user: { id: string; email: string } | null = null;
        try {
          const found = await prisma.adminUser.findUnique({
            where: { email: credentials.email as string },
          });

          if (found && (await compare(credentials.password as string, found.password))) {
            user = { id: found.id, email: found.email };
          }
        } catch (err) {
          console.error("[auth] authorize error:", err);
          return null;
        }

        try {
          if (user) await clearLoginFailures(identity);
          else await recordLoginFailure(identity);
        } catch (err) {
          console.error("[auth] rate limit update failed:", err);
        }

        // Second factor: the password alone is not enough. A browser becomes
        // trusted only after entering the emailed code (see /api/admin/otp),
        // which sets the admin_2fa cookie. Without it, refuse the session even
        // when the password is correct — so sign-in can't skip the code.
        if (user) {
          const trustedCookie = readCookie(request?.headers.get("cookie"), TRUSTED_COOKIE);
          if (!isTrusted(trustedCookie, user.email)) {
            throw new OtpRequiredError();
          }
        }

        return user;
      },
    }),
  ],
});
