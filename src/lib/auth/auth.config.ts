import type { NextAuthConfig } from "next-auth";

// Edge-safe base config (NO database imports) — shared by the full server auth
// and by middleware.ts. Providers that touch Postgres are added only in auth.ts.
const PROTECTED = ["/profil", "/dokumen", "/akaun"];

export const authConfig = {
  session: { strategy: "jwt" },
  pages: { signIn: "/masuk" },
  trustHost: true,
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) (token as Record<string, unknown>).uid = (user as { id?: string }).id;
      return token;
    },
    session({ session, token }) {
      const uid = (token as Record<string, unknown>).uid;
      if (uid && session.user) (session.user as { id?: string }).id = String(uid);
      return session;
    },
    authorized({ auth, request }) {
      const path = request.nextUrl.pathname;
      if (PROTECTED.some((p) => path === p || path.startsWith(p + "/"))) {
        return !!auth?.user;
      }
      return true;
    },
  },
} satisfies NextAuthConfig;
