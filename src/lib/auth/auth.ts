import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { findUserByEmail } from "./users";
import { verifyPassword } from "./passwords";

// Gated path prefixes — anonymous users are redirected to /masuk.
const PROTECTED = ["/profil", "/dokumen", "/akaun"];

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/masuk" },
  trustHost: true, // reachable via Tailscale / megu.my, not only localhost
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      authorize: async (c) => {
        const email = typeof c?.email === "string" ? c.email : "";
        const password = typeof c?.password === "string" ? c.password : "";
        if (!email || !password) return null;
        const u = await findUserByEmail(email);
        if (!u?.passwordHash) return null;
        const ok = await verifyPassword(password, u.passwordHash);
        return ok ? { id: u.id, email: u.email } : null;
      },
    }),
    ...(process.env.AUTH_GOOGLE_ID ? [Google] : []),
  ],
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
});
