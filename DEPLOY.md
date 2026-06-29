# KiraFaraid — Running & Deploying

## TL;DR — why "Kira Faraid" wasn't clickable

You were opening the **dev server** through your Tailscale host (`megu.tail757d73.ts.net`),
not `localhost`. In dev mode, Next.js 16 **blocks the client JavaScript bundle** for any
non-localhost origin, so the page rendered but nothing was interactive.

Two things fix this:
1. `next.config.ts` now lists your hosts in `allowedDevOrigins` (dev over Tailscale works).
2. For real hosting, run the **production** build (below) — it has no such restriction.

---

## Local development

```bash
docker compose up -d        # Postgres only (host port 5439)
npm run dev                 # http://localhost:3939  (also reachable over LAN/Tailscale)
npm test                    # 65 tests
npm run validate            # e-Faraid cross-validation report
```

If you open the dev server from a new host/domain and it isn't clickable, add that host to
`allowedDevOrigins` in `next.config.ts` and restart `npm run dev`.

---

## Production on megu.my (Docker — recommended)

The whole stack (app + Postgres) runs from docker-compose:

```bash
docker compose --profile prod up -d --build
```

- App listens on host port **3939** (container 3000).
- Postgres runs as the `db` service; the app connects to it internally on 5432.
- Point your reverse proxy / Cloudflare for **megu.my** at `http://127.0.0.1:3939`.

Override secrets in production (don't ship the defaults):

```bash
# e.g. in an .env file next to docker-compose.yml
ADMIN_KEY=change-me-to-something-long
```

Production mode does **not** restrict origins, so `megu.my` works with no extra config.
After changing code: `docker compose --profile prod up -d --build` again.

### Production without Docker
```bash
npm run build
PORT=3939 HOSTNAME=0.0.0.0 node .next/standalone/server.js
# (copy .next/static and public alongside, or just use the Docker image)
```

---

## Environment variables

| Var            | Dev default                                              | Notes                          |
|----------------|----------------------------------------------------------|--------------------------------|
| `DATABASE_URL` | `postgres://kirafaraid:kirafaraid@localhost:5439/...`    | In Docker: host `db`, port 5432 |
| `ADMIN_KEY`    | `kirafaraid-admin`                                       | Gate for `/admin` — change it! |

The app degrades gracefully if Postgres is unreachable (the calculator still works;
data submission and stats simply no-op).
