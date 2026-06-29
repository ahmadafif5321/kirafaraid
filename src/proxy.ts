import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth/auth.config";

// Next 16 "proxy" (formerly middleware). Edge-safe: uses the DB-free authConfig.
// Gates the protected prefixes via the `authorized` callback as defense-in-depth;
// per-page requireUser() remains the primary guard.
const { auth } = NextAuth(authConfig);

export default auth;

export const config = {
  matcher: ["/profil/:path*", "/dokumen/:path*", "/akaun/:path*"],
};
