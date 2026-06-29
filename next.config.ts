import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // When the dev server is reached through a non-localhost host (e.g. Tailscale
  // `megu.tail757d73.ts.net`, or a domain), Next 16 blocks the client JS bundle
  // cross-origin by default — the page renders but is NOT clickable. List every
  // host you open `next dev` from here. (Dev-only; ignored in production.)
  allowedDevOrigins: [
    "megu.tail757d73.ts.net",
    "megu.my",
    "www.megu.my",
  ],

  // Self-contained server build for Docker / megu.my deployment (`next start`
  // unaffected). Produces .next/standalone with a minimal node server.
  output: "standalone",
};

export default nextConfig;
