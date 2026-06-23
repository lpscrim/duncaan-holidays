import type { NextAuthConfig } from "next-auth";

// Edge-safe config — no Prisma/DB imports, used only in proxy.ts
export const authConfig: NextAuthConfig = {
  pages: {
    signIn: "/admin/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60,
  },
  callbacks: {
    jwt({ token, user }) {
      if (user) token.id = user.id;
      return token;
    },
    session({ session, token }) {
      if (session.user) (session.user as { id?: string }).id = token.id as string;
      return session;
    },
  },
  providers: [], // providers added in auth.ts (Node.js only)
};
