# Urus Pusaka — Slice 1 Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add accounts, an encrypted estate profile + asset inventory, a reusable document engine, and the first generated document (Ringkasan Pembahagian Faraid) to KiraFaraid, plus a calculator→account funnel — without changing the existing anonymous calculator.

**Architecture:** Next.js 16 App Router on the existing Postgres. Auth.js v5 with a Credentials provider (JWT sessions) + optional Google. Sensitive PII encrypted at rest with AES-256-GCM. A shared `DocumentShell` print layout renders per-document bodies from a typed estate view-model. The existing `src/lib/faraid/*` engine is reused unchanged.

**Tech Stack:** Next.js 16, TypeScript, Tailwind, Postgres (`pg`), Auth.js v5 (`next-auth@beta`), `bcryptjs`, Node `crypto` (AES-256-GCM), `vitest`, Playwright.

## Global Constraints

- Madhab/correctness, BM-default + EN toggle, emerald/teal theme — match existing app verbatim.
- Anonymous routes (`/kira`, `/belajar`, `/statistik`, `/sadaqah`) MUST keep working with NO login.
- PII fields (names, IC, free-text notes) encrypted at rest via `encrypt()`/`decrypt()`. IC is NEVER logged and NEVER placed in a URL.
- DB access degrades gracefully when Postgres is down (existing pattern in `src/lib/db.ts`).
- Every generated document carries the disclaimer: *"Dokumen panduan, bukan dokumen sah di sisi undang-undang. Sila sahkan dengan peguam syarie / Amanah Raya / Mahkamah Syariah."*
- New secrets via env: `AUTH_SECRET`, `ENCRYPTION_KEY` (32-byte base64), optional `AUTH_GOOGLE_ID`/`AUTH_GOOGLE_SECRET`. Document in `.env.example` and `DEPLOY.md`.
- Run `npm test` and `npm run build` green before each task's final commit.

---

### Task 1: AES-256-GCM crypto helper

**Files:**
- Create: `src/lib/crypto.ts`
- Test: `src/lib/crypto.test.ts`

**Interfaces:**
- Produces: `encrypt(plain: string): string` and `decrypt(token: string): string` (token = `v1:<ivB64>:<tagB64>:<cipherB64>`). Reads `process.env.ENCRYPTION_KEY` (base64, 32 bytes). `encrypt("")` returns `""`; `decrypt("")` returns `""`.

- [ ] **Step 1: Add dep + env.** `npm i bcryptjs && npm i -D @types/bcryptjs`. Append to `.env.local` and `.env.example`: `ENCRYPTION_KEY=` set to `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` output (real value in `.env.local`, placeholder in `.env.example`).
- [ ] **Step 2: Write failing test** `src/lib/crypto.test.ts`:
```ts
import { describe, it, expect, beforeAll } from "vitest";
import { randomBytes } from "node:crypto";
beforeAll(() => { process.env.ENCRYPTION_KEY = randomBytes(32).toString("base64"); });
import { encrypt, decrypt } from "./crypto";
describe("crypto", () => {
  it("round-trips text", () => { const t = encrypt("900101-10-5523"); expect(t).not.toContain("900101"); expect(decrypt(t)).toBe("900101-10-5523"); });
  it("handles empty", () => { expect(encrypt("")).toBe(""); expect(decrypt("")).toBe(""); });
  it("produces different ciphertext each call (random IV)", () => { expect(encrypt("x")).not.toBe(encrypt("x")); });
});
```
- [ ] **Step 3: Run** `npx vitest run src/lib/crypto.test.ts` → FAIL (module missing).
- [ ] **Step 4: Implement** `src/lib/crypto.ts`:
```ts
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
function key(): Buffer {
  const k = process.env.ENCRYPTION_KEY;
  if (!k) throw new Error("ENCRYPTION_KEY missing");
  const b = Buffer.from(k, "base64");
  if (b.length !== 32) throw new Error("ENCRYPTION_KEY must be 32 bytes (base64)");
  return b;
}
export function encrypt(plain: string): string {
  if (!plain) return "";
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return `v1:${iv.toString("base64")}:${c.getAuthTag().toString("base64")}:${enc.toString("base64")}`;
}
export function decrypt(token: string): string {
  if (!token) return "";
  const [v, ivB, tagB, dataB] = token.split(":");
  if (v !== "v1") throw new Error("bad token");
  const d = createDecipheriv("aes-256-gcm", key(), Buffer.from(ivB, "base64"));
  d.setAuthTag(Buffer.from(tagB, "base64"));
  return Buffer.concat([d.update(Buffer.from(dataB, "base64")), d.final()]).toString("utf8");
}
```
- [ ] **Step 5: Run** `npx vitest run src/lib/crypto.test.ts` → PASS.
- [ ] **Step 6: Commit** `git add -A && git commit -m "feat: AES-256-GCM crypto helper for PII at rest"`.

---

### Task 2: Account/profile schema

**Files:**
- Create: `src/lib/account/schema.ts` (exports `ensureAccountSchema()`)
- Test: `src/lib/account/schema.test.ts` (skipped if no DB)

**Interfaces:**
- Consumes: `getPool` from `src/lib/db.ts`.
- Produces: `ensureAccountSchema(): Promise<void>` creating tables `users, accounts, estate_profiles, assets, heirs, faraid_cases, documents` (see spec §5). Idempotent (`CREATE TABLE IF NOT EXISTS`), module-flag guarded.

- [ ] **Step 1:** Write `ensureAccountSchema()` with the 7 `CREATE TABLE IF NOT EXISTS` statements from spec §5 (users.email `citext` — `CREATE EXTENSION IF NOT EXISTS citext`; numeric for asset.value; jsonb/text for encrypted columns since ciphertext is text). Guard with `let ensured = false`.
- [ ] **Step 2:** Test (guarded by `dbAvailable()`): call `ensureAccountSchema()` twice, then `SELECT to_regclass('public.estate_profiles')` is non-null. If no DB, `it.skip`.
- [ ] **Step 3:** Run `npx vitest run src/lib/account/schema.test.ts` (PASS or skipped).
- [ ] **Step 4:** Commit `feat: account + estate-profile Postgres schema`.

---

### Task 3: Auth.js v5 config + password hashing

**Files:**
- Create: `src/lib/auth/auth.ts` (NextAuth config), `src/lib/auth/passwords.ts`, `src/app/api/auth/[...nextauth]/route.ts`
- Create: `src/lib/auth/users.ts` (createUser/findUserByEmail using crypto for name)
- Test: `src/lib/auth/passwords.test.ts`

**Interfaces:**
- Produces: `hashPassword(pw): Promise<string>`, `verifyPassword(pw, hash): Promise<boolean>`; `auth()`, `signIn`, `signOut`, `handlers` from `auth.ts`; `createUser({email,password,name})`, `findUserByEmail(email)` (returns `{id,email,passwordHash,name}`); session has `user.id`.

- [ ] **Step 1:** `npm i next-auth@beta`. Add `AUTH_SECRET` to `.env.local`/`.env.example` (`npx auth secret` or randomBytes base64).
- [ ] **Step 2:** Test `passwords.test.ts`: `verifyPassword("pw", await hashPassword("pw"))` true; wrong pw false.
- [ ] **Step 3:** Run → FAIL.
- [ ] **Step 4:** Implement `passwords.ts` (bcryptjs, cost 10). Implement `users.ts` (`createUser` inserts into `users` with `encrypt(name)`, returns row; `findUserByEmail` lower-cases email). Implement `auth.ts`:
```ts
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { findUserByEmail } from "./users";
import { verifyPassword } from "./passwords";
export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/masuk" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      authorize: async (c) => {
        const u = await findUserByEmail(String(c.email));
        if (!u?.passwordHash) return null;
        return (await verifyPassword(String(c.password), u.passwordHash)) ? { id: u.id, email: u.email } : null;
      },
    }),
    ...(process.env.AUTH_GOOGLE_ID ? [Google] : []),
  ],
  callbacks: {
    jwt: ({ token, user }) => { if (user) token.uid = user.id; return token; },
    session: ({ session, token }) => { if (token.uid) session.user.id = String(token.uid); return session; },
  },
});
```
`route.ts`: `export const { GET, POST } = handlers;`
- [ ] **Step 5:** Run `npx vitest run src/lib/auth/passwords.test.ts` → PASS; `npm run build` green.
- [ ] **Step 6:** Commit `feat: Auth.js v5 (credentials + optional Google) with bcrypt`.

---

### Task 4: Signup + login UI and actions

**Files:**
- Create: `src/app/daftar/page.tsx`, `src/app/masuk/page.tsx`, `src/lib/auth/actions.ts` (server actions: `registerAction`, with PDPA consent required)
- Modify: `src/components/Nav.tsx` (add Masuk/Daftar when logged out, Profil/Log keluar when logged in)

**Interfaces:**
- Consumes: `createUser`, `signIn` (credentials).
- Produces: working `/daftar` (email, password, name, PDPA consent checkbox → createUser → signIn → redirect `/profil`) and `/masuk` (email+password → signIn; Google button if enabled).

- [ ] **Step 1:** `actions.ts` `registerAction(formData)`: validate email/password length/consent; reject if email exists; `createUser`; `await signIn("credentials", {...,redirectTo:"/profil"})`. Return field errors otherwise.
- [ ] **Step 2:** Build `/daftar` and `/masuk` client forms (emerald theme, BM default via `useLang`), wired to the action / `signIn`. PDPA consent text + link.
- [ ] **Step 3:** Nav: use `auth()` (server) to switch links.
- [ ] **Step 4:** Manual: `npm run build` green; Playwright smoke (register → lands on /profil). Commit `feat: signup + login UI with PDPA consent`.

---

### Task 5: Route protection + /akaun (export & delete)

**Files:**
- Create: `src/middleware.ts` (protect `/profil`, `/dokumen`, `/akaun`), `src/app/akaun/page.tsx`, `src/lib/account/gdpr.ts` (`exportUserData(userId)`, `deleteUser(userId)`)
- Test: `src/lib/account/gdpr.test.ts` (guarded by DB)

**Interfaces:**
- Produces: middleware redirecting anonymous users from gated paths to `/masuk`; `/akaun` with "Muat turun data saya" (JSON) and "Padam akaun" (hard delete cascade).

- [ ] **Step 1:** Middleware using `auth` — `export { auth as middleware }` with a `matcher` for the gated paths; in `auth.ts` add `authorized` callback returning `!!auth` for those paths.
- [ ] **Step 2:** `gdpr.ts`: `exportUserData` joins profile/assets/heirs/cases/documents, `decrypt`s PII, returns plain object. `deleteUser` deletes rows by user_id (FK `ON DELETE CASCADE` defined in schema).
- [ ] **Step 3:** Test export round-trip + delete removes rows (DB-guarded).
- [ ] **Step 4:** `/akaun` UI with the two buttons (delete behind a confirm). Commit `feat: route protection + data export/delete`.

---

### Task 6: Estate profile + asset/heir store

**Files:**
- Create: `src/lib/account/profile.ts` (CRUD + `netEstate(profileId)`), `src/lib/account/types.ts`
- Test: `src/lib/account/profile.test.ts`

**Interfaces:**
- Produces: `getOrCreateProfile(userId)`, `saveProfile(userId, fields)`, `listAssets/addAsset/deleteAsset`, `listHeirs/saveHeirs`, and `netEstateBreakdown(profileId)` reusing `computeNetEstate` from `src/lib/faraid/estate.ts`. All PII encrypted via `encrypt` on write, `decrypt` on read.

- [ ] **Step 1:** `types.ts`: `ProfileFields`, `Asset`, `Heir` (relation key ∈ engine keys).
- [ ] **Step 2:** Test (DB-guarded): create profile, add 2 assets (one `is_joint`), `netEstateBreakdown` deducts spouse harta-sepencarian share via `computeNetEstate`; heir round-trip decrypts name.
- [ ] **Step 3:** Implement `profile.ts` (parameterised queries; map relation→engine key). Run tests → PASS.
- [ ] **Step 4:** Commit `feat: estate profile, assets, heirs store with net-estate calc`.

---

### Task 7: Profile UI (/profil)

**Files:**
- Create: `src/app/profil/page.tsx`, `src/components/profile/ProfileForm.tsx`, `AssetTable.tsx`, `HeirEditor.tsx`

**Interfaces:**
- Consumes: Task 6 store via server actions.
- Produces: a gated page where the user edits owner details (name, IC, marital status, deceased+date), manages the asset/liability inventory (with `is_joint` toggle), and names heirs mapped to engine relation keys. Shows live net-estate breakdown. Autosaves.

- [ ] **Step 1:** Server actions wrapping Task 6 functions (read `auth()` for userId).
- [ ] **Step 2:** Build the three components + page (emerald theme, BM default, mobile-first). IC input masked; never rendered in any URL.
- [ ] **Step 3:** Manual Playwright: fill profile, add assets, see net estate. `npm run build` green. Commit `feat: estate profile UI`.

---

### Task 8: Document engine (DocumentShell + Hijri date)

**Files:**
- Create: `src/components/documents/DocumentShell.tsx`, `src/lib/documents/hijri.ts`, `src/app/dokumen/dokumen-print.css`
- Test: `src/lib/documents/hijri.test.ts`

**Interfaces:**
- Produces: `DocumentShell({ title, refNo, parties, children })` rendering letterhead, Hijri+Gregorian date (`toHijri(date): string`), body slot, signature blocks, disclaimer, with A4 `@media print` CSS (hides nav/footer, sets page size). `toHijri` via a small tabular algorithm (no network).

- [ ] **Step 1:** Test `toHijri(new Date("2026-06-29"))` returns a plausible `"… 1447 H"` string (assert it ends with " H" and contains a 4-digit year ≥ 1447).
- [ ] **Step 2:** Implement `hijri.ts` (Kuwaiti/tabular algorithm), `DocumentShell`, print CSS. Run test → PASS.
- [ ] **Step 3:** Commit `feat: document shell + hijri date + print layout`.

---

### Task 9: Ringkasan Pembahagian Faraid document

**Files:**
- Create: `src/lib/documents/faraidDoc.ts` (`buildFaraidDoc(profile, caseRow): FaraidDocVM`), `src/components/documents/FaraidSummary.tsx`, `src/app/dokumen/page.tsx` (list), `src/app/dokumen/faraid/[id]/page.tsx`
- Test: `src/lib/documents/faraidDoc.test.ts`

**Interfaces:**
- Consumes: `calculateFaraid` result + named heirs from Task 6.
- Produces: `buildFaraidDoc` mapping each engine share (grouped, with `amountEach`) to **named** individuals (e.g. son group → ["Ahmad","Bakar"]), returning rows `{ name, relationLabel, fraction, percent, amount }`, the estate breakdown, and notes. `FaraidSummary` renders them inside `DocumentShell`; `/dokumen/faraid/[id]` shows it with a `Cetak / Simpan PDF` button.

- [ ] **Step 1:** Test `buildFaraidDoc`: profile with wife + 2 named sons + 1 named daughter, estate 240000 → rows: wife 1/8 RM30000; each son RM84000; daughter RM42000; total 240000.
- [ ] **Step 2:** Run → FAIL. Implement `faraidDoc.ts` (expand each heir group into `count` named rows using `amountEach`; fall back to "Waris N" if unnamed).
- [ ] **Step 3:** Run → PASS. Build `FaraidSummary` + the two pages (print button calls `window.print()`).
- [ ] **Step 4:** `npm run build` green. Commit `feat: Ringkasan Pembahagian Faraid document`.

---

### Task 10: Calculator → account funnel + integration QA

**Files:**
- Modify: `src/components/Results.tsx` (add "Daftar untuk simpan & jana Ringkasan" CTA carrying the case)
- Create: `src/lib/account/seedCase.ts` (`seedCaseFromFunnel(userId, input)` → creates profile + faraid_case)
- Modify: `src/app/daftar/page.tsx` (accept `?seed=` to carry the case)

**Interfaces:**
- Consumes: existing `FaraidInput`/`FaraidResult` on the result page; Task 6 store.
- Produces: anonymous result CTA → `/daftar?seed=<base64 of input>` → on register, `seedCaseFromFunnel` creates the user's first profile + case → redirect `/dokumen/faraid/[newId]`.

- [ ] **Step 1:** Results CTA builds `seed` from the current input (client-side only; no PII).
- [ ] **Step 2:** `registerAction` (Task 4) decodes `seed` and calls `seedCaseFromFunnel`.
- [ ] **Step 3:** Full Playwright funnel test: anonymous calc → CTA → register → lands on a faraid document with correct RM figures → screenshot the print view.
- [ ] **Step 4:** `npm test` + `npm run build` green; Docker prod build still works. Commit `feat: calculator→account funnel + Slice 1 integration`.

---

## Self-review notes
- Spec coverage: §4 auth (T3,4,5) · §5 schema (T2) · §6 profile/assets/heirs (T6,7) · §7 faraid doc (T8,9) · §8 funnel (T10) · §9 privacy: encryption (T1), consent (T4), export/delete (T5), anonymous routes untouched (constraint) · §10 testing (each task). All covered.
- Types: `encrypt/decrypt` (T1) used by T2,3,6; `netEstateBreakdown` (T6) used by T7,9; `buildFaraidDoc` rows (T9) consumed by `FaraidSummary`. Consistent.
- No placeholders in correctness-critical steps; UI tasks specify components, theme, and the exact behaviours/figures to verify.
