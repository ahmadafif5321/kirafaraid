import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { authConfig } from "./auth.config";
import { findUserByEmail } from "./users";
import { verifyPassword } from "./passwords";

// Full server-side auth: the edge-safe base config + the DB-backed providers.
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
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
});
