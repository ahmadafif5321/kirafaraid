# Urus Pusaka — Document Generator, Slice 1 (Foundation + Faraid Document)

- **Date:** 2026-06-29
- **Status:** Approved design → ready for implementation plan
- **Project:** KiraFaraid (`~/Faraid/kirafaraid`), Next.js 16 + Postgres
- **Supersedes/extends:** the existing anonymous faraid calculator + sadaqah module (unchanged)

## 1. Goal

Evolve KiraFaraid from an anonymous calculator into the foundation of an Islamic
estate-management platform by adding **user accounts**, an **encrypted estate profile +
asset inventory**, a reusable **document template engine**, and the first generated
document: **Ringkasan Pembahagian Faraid** (a print-to-PDF faraid distribution summary).

The anonymous calculator, glossary, sadaqah and stats stay exactly as they are. Personal
data (names, IC, asset values) exists **only** for users who opt into an account.

## 2. Scope

### In scope (Slice 1)
- Auth.js (v5) accounts: email/password + optional Google, on existing Postgres.
- Estate Profile + **Senarai Harta** (asset/liability inventory) with net-estate and
  harta-sepencarian computation feeding the existing faraid engine.
- Reusable **document template engine** (shared A4 print layout + per-document body).
- First document: **Ringkasan Pembahagian Faraid** (named heirs, fractions + RM, print/Save-as-PDF).
- **Funnel**: result page CTA → signup → carry the just-computed case into the new profile.
- Privacy/PDPA: consent, encryption at rest, data export + account deletion.

### Out of scope (later slices, separate specs)
- **Slice 2:** Draf Wasiat (≤⅓) document. **Slice 3:** Borang Ikrar Wakaf.
- Server-side PDF rendering (browser Save-as-PDF only in v1).
- Sharing documents by link, multi-user/family sharing, mobile app.
- Payments/subscriptions.

## 3. Roadmap (decomposition)

| Slice | Adds | Notes |
|---|---|---|
| **1 (this)** | accounts, estate profile, asset inventory, doc engine, Faraid document, funnel | builds the reusable engine; proves the whole stack |
| 2 | Draf Wasiat (≤⅓) document + wasiat fields (wasi, witnesses, bequests to non-heirs) | one body component + small form |
| 3 | Borang Ikrar Wakaf + wakaf fields (wakif, mauquf alaih, nazir, am/khas) | one body component + small form |
| later | server PDF, document sharing, more languages, advisor/officer hand-off | reuse engine |

## 4. Architecture

- **Auth:** Auth.js v5 (`next-auth@beta`) with a **Credentials** provider (email + password,
  hashed with bcrypt/argon2) and an optional **Google** provider. Because Credentials requires
  the **JWT session strategy**, the whole app uses JWT sessions; users/accounts are persisted in
  Postgres. Middleware-gated routes for the authenticated area.
- **Routes (new):**
  - Public: `/daftar` (signup), `/masuk` (login) — and existing anonymous routes unchanged.
  - Gated: `/profil` (estate profile + assets), `/dokumen` (list/create), `/dokumen/faraid/[id]` (print page), `/akaun` (export/delete data).
- **Document engine:** a single `DocumentShell` React component — letterhead/title, parties,
  Hijri+Gregorian date, a `children` body slot, signature blocks, disclaimer, and `@media print`
  A4 CSS — plus one **body component per document kind**, fed by a typed view-model derived from
  the `EstateProfile`. New document = new body component + a mapper. Lives under
  `src/lib/documents/` (logic) and `src/components/documents/` (UI).
- **Reuse:** the existing `src/lib/faraid/*` engine is unchanged; the Faraid document consumes
  its `FaraidResult` (it already returns per-person `amountEach`).

## 5. Data model (Postgres)

Sensitive columns marked 🔒 are encrypted at rest via AES-256-GCM using a server
`ENCRYPTION_KEY` (helper `src/lib/crypto.ts`: `encrypt()/decrypt()`); IC is always encrypted,
never logged, never placed in a URL.

```
users            id, email (unique, citext), password_hash (nullable for Google-only),
                 name, image, created_at
accounts         Auth.js OAuth link rows (provider, providerAccountId, user_id, ...)
estate_profiles  id, user_id, owner_name🔒, owner_ic🔒, deceased(bool), date_of_death,
                 marital_status, notes🔒, created_at, updated_at
assets           id, profile_id, kind[hartanah|tunai|akaun|saham|kenderaan|perniagaan|lain],
                 label, value(numeric), is_joint(bool, harta sepencarian),
                 is_liability(bool), note🔒, created_at
heirs            id, profile_id, relation(maps to engine heir key), name🔒, count(int),
                 note🔒                         -- named people behind each engine slot
faraid_cases     id, profile_id, label, input_json🔒, result_json, created_at
documents        id, profile_id, kind[faraid|wasiat|wakaf|senarai], title,
                 payload_json🔒, created_at
```

`assets` → net estate: `sum(value where !is_liability) − sum(value where is_liability)`,
with the surviving spouse's share of `is_joint` assets removed first (harta sepencarian),
matching the existing `computeNetEstate` semantics.

## 6. Estate Profile + Senarai Harta

`/profil` lets a user record: owner identity (name, IC, marital status, deceased + date of
death if applicable), an **asset/liability inventory**, and **named heirs** mapped to the
engine's relation keys (e.g. two sons → "Ahmad", "Bakar"). The inventory computes net estate
(after debts, funeral, wasiat ≤⅓, harta sepencarian) and that value flows into the faraid
engine. All edits autosave to the user's profile (encrypted).

## 7. Document — Ringkasan Pembahagian Faraid

From a saved `faraid_case` + named heirs, `/dokumen/faraid/[id]` renders an A4 print page via
`DocumentShell`:
- **Header:** title "Ringkasan Pembahagian Faraid", reference no., Hijri + Gregorian date.
- **Si mati:** name, IC (maskable), date of death.
- **Estate:** gross, deductions (funeral, debts, wasiat ≤⅓, harta sepencarian), **net for faraid**.
- **Table:** each **named** heir → relation, share fraction, % , RM (per person via `amountEach`),
  with `'awl`/`radd`/notes surfaced.
- **Footer:** signature blocks (waris / pegawai / saksi), and the standard disclaimer
  *"Dokumen panduan, bukan dokumen sah di sisi undang-undang. Sila sahkan dengan peguam syarie /
  Amanah Raya / Mahkamah Syariah."*
- **Action:** `Cetak / Simpan PDF` (browser print). BM default; Hijri date via a small converter.

## 8. Calculator → account funnel

On the existing anonymous `/kira` result, add a CTA: *"Daftar untuk simpan kes ini & jana
Ringkasan Pembahagian Faraid."* The current `FaraidInput`+result are carried through signup
(client-side / query state, not persisted server-side until the user consents), then seeded
into their new profile as the first `faraid_case`.

## 9. Privacy, PDPA & security

- PDPA consent checkbox + privacy notice at signup; no marketing without opt-in.
- AES-256-GCM encryption at rest for all 🔒 fields; TLS in transit; IC never logged or in URLs.
- `/akaun`: **export my data** (JSON download) and **delete account & all data** (hard delete).
- Anonymous calculator/stats keep collecting only the existing structural, non-PII data.
- Secrets (`ENCRYPTION_KEY`, `AUTH_SECRET`, Google creds) via env; documented in `DEPLOY.md`.

## 10. Testing

- Reuse existing 65 tests (engine unchanged).
- New unit: `crypto` encrypt/decrypt round-trip; net-estate + harta-sepencarian math;
  heir-name → engine-slot mapping; Hijri date conversion.
- New integration: signup/login (credentials + Google mock); gated routes reject anonymous;
  profile autosave; faraid document renders correct named figures; data export/delete.
- Manual QA: full funnel (anonymous calc → signup → profile → generate → print preview) via
  the existing Playwright harness, with a screenshot of the printed document.

## 11. Acceptance criteria

1. A visitor can use the calculator anonymously exactly as before.
2. From a result, they can sign up and the case is carried into a new profile.
3. A logged-in user can build an estate profile + asset inventory; net estate computes correctly.
4. They can generate a **Ringkasan Pembahagian Faraid** with **named** heirs and correct RM
   figures, and Save-as-PDF via print.
5. PII is encrypted at rest; anonymous routes never require login; data export + account
   deletion work.
6. All existing + new tests pass; production build clean; Dockerized deploy still works.

## 12. Assumptions / open questions

- Auth.js v5 Credentials ⇒ JWT sessions (not DB sessions); acceptable for v1.
- Hijri conversion via a small dependency or table (no external API).
- IC validation = format only (not a government lookup).
- One profile per user in v1 (multiple profiles deferred).
