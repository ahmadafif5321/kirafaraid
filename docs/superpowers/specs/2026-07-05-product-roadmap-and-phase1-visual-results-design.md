# KiraFaraid — Product Roadmap + Phase 1 (Visual Results) Design

- **Date:** 2026-07-05
- **Status:** APPROVED + EXPANDED (2026-07-05) — owner approved results design and expanded
  scope to the full "Pusaka Journey Assistant" + "Modern Amanah" design system (see §10).
  Implementation authorized to run autonomously; payments explicitly deferred.
- **Project:** KiraFaraid (`~/Faraid/kirafaraid`), Next.js 16 + Postgres
- **Builds on:** effortless-wizard (merged) + urus-pusaka-foundation Slice 1 (merged)

## 1. Vision

Turn KiraFaraid from a good calculator into a **sellable product and portfolio piece**:
the best free faraid calculator in Malaysia (the traffic magnet), monetized through
**one-off premium documents**, with the code **public on GitHub** as a portfolio
showcase while the business sells the hosted service.

## 2. Competitor research (2026-07-05)

| Site | Model | Lesson for us |
|---|---|---|
| **WasiatKu** (wasiatku.com.my) | B2C productized documents — Wasiat RM280–480, Hibah RM980–2,800, bundles, installments, "15 minit siap", lawyer panel, "100% Patuh Syariah" branding | Malaysians pay for self-serve Islamic estate documents; trust signals (patuh syariah, encryption, certification) drive conversion; price anchor exists |
| **as-Salihin** (as-salihin.com) | Licensed trustee company — full wasiat/hibah/trust/wakaf services + agent network (IEP) | The regulated high-touch end. Not our lane (needs Trust Companies Act license). Future: referral partner for users who need executors/trustees |
| **MAIS** (mais.gov.my) | Government estate administration + Baitulmal | The authority layer users will eventually face. Our content should explain *their* process (fees, Baitulmal rules) — nobody else does this well |

**Our edge:** none of the three has a good, free, instant faraid calculator.
Ours is already engine-tested (JAKIM e-Faraid aligned, Shafi'i) with an effortless
wizard. The calculator is the top-of-funnel none of them built.

**Legal guardrail:** we sell *generated informational documents + premium features*,
never "will-writing services" (regulated territory). Disclaimers stay prominent;
premium pack includes guidance to bring documents to a lawyer/trustee/MAIS.

## 3. Business decisions (locked)

1. **Monetization: freemium one-off documents.** Calculator free forever.
   Premium = paid generated documents (see Phase 3). No subscription for now.
2. **Repo: fully public, sell the hosted service.** Portfolio value maximized;
   what customers pay for is convenience — hosted app, domain, payments, support.
3. **Payments: no SSM yet — start simple.** Launch with an FPX-friendly,
   individual-friendly Malaysian gateway (toyyibPay or Billplz). Payment layer
   built **gateway-agnostic** so switching/adding (e.g. Stripe MY after SSM
   registration) is cheap. SSM Enterprise (~RM30/year) registered when ready.

## 4. Phasing (locked)

| Phase | Contents | Status |
|---|---|---|
| **1 — Wow the free product** | Visual results page (Peta Waris + explanations), one-tap scenarios | **This spec** — results design approved; scenarios OPEN |
| **2 — Face to the world** | Landing page + trust signals; GitHub portfolio push (README rewrite, screenshots, architecture doc, methodology/sources doc, license choice, live demo link) | Own spec later |
| **3 — Money** | Premium document pack (polished Faraid report PDF, Draf Wasiat, estate process guide), gateway-agnostic payments starting with FPX | Own spec later |

Order rationale: payments before product-wow monetizes something not yet worth
paying for; GitHub push before visuals showcases the "before" version.

## 5. Phase 1a — Visual results page (APPROVED via mockup)

Mockups: `.superpowers/brainstorm/393742-1783238923/content/results-final-v3.html`

### Page structure (top to bottom)

1. **Header** — "Keputusan Faraid", net estate + "selepas hutang & belanja" note,
   Kira semula button. (Estate breakdown box for Malaysia mode stays as today.)
2. **🌳 Peta Waris (the hero)** — heirs as cards in family tiers around Si Mati:
   - Tiers: *Ibu bapa* → *Si mati & pasangan* → *Anak-anak* → (when present)
     *Adik-beradik*, *Datuk/Nenek*, etc.
   - Each node: emoji avatar, heir name (BM/EN via i18n), RM amount, fraction.
   - Si Mati node: dashed border, no amount.
   - **Grouped nodes:** same-type heirs collapse into one node with a ×N count
     badge (e.g. "Anak lelaki ×2" showing per-person RM). Keeps the map clean
     with many siblings.
   - Baitulmal (when applicable) appears as its own node in a final tier.
3. **Penjelasan setiap waris** — detail cards (upgrade of today's cards):
   - Emoji avatar, heir label, fraction + **percentage**, group RM total,
     per-person RM when count > 1.
   - Mini proportional strip (thin progress bar, heir-colored) — the one element
     kept from the discarded "Pusaka Bar" option.
   - Plain-BM 💡 "why" line (existing `explainShare`), extended with
     counterfactual hints where cheap (e.g. "Jika tiada anak, isteri dapat 1/4").
4. **Total bar** — "Jumlah diagihkan RM X ✓".
5. Existing sections unchanged: 'Awl/Radd badges, advisories, disclaimer,
   document-funnel CTA, sadaqah CTA.

### Interactions (locked via mockup toggles)

- **Tap-to-explain sync:** tapping a Peta Waris node highlights it (amber
  outline) and scrolls to + highlights its explanation card.
- **Peta Waris always visible** — no collapse toggle.
- Discarded: full-width proportional "Pusaka Bar" (option A hero) and donut
  chart (option B) — owner chose map + explanations only.

### Implementation notes

- Pure CSS/React — **no chart library**. Map = flex tiers, like the mockup.
- New component `PetaWaris.tsx` + upgraded `Results.tsx`; a pure mapper
  `sharesToTiers(result, input)` in `src/lib/faraid/` derives tiers from
  `FaraidResult.shares` keys (unit-testable; engine untouched, 76 tests green).
- Emoji avatars per heir key (👩 isteri, 👨 suami, 👵 ibu/nenek, 👴 bapa/datuk,
  👦/👧 anak, 🧑 saudara, 🏛️ baitulmal, 🕊️ si mati).
- Bilingual via existing `t()`/`heirLabel`. Percentages from `share.fraction`.
- Print/PDF document (Ringkasan Pembahagian) can later reuse PetaWaris for the
  premium report (Phase 3).

## 6. Phase 1b — One-tap scenarios (RESOLVED by owner, 2026-07-05)

Six scenarios (`src/lib/faraid/scenarios.ts`), shown as cards on the homepage
and optionally as a Step 0 entry; tapping prefills the wizard (fields editable,
Semakan Waris review step NOT skipped):

1. Suami meninggal: isteri + anak-anak
2. Isteri meninggal: suami + anak-anak
3. Tiada anak: pasangan + ibu bapa
4. Tiada anak: pasangan + adik-beradik
5. Hanya anak perempuan
6. Tiada waris dekat / kemungkinan Baitulmal

## 10. Scope expansion — "Pusaka Journey Assistant" + "Modern Amanah" (owner, 2026-07-05)

Owner-directed expansion, implemented in this round (payments still deferred):

- **Explanatory intelligence** (pure modules, engine untouched, engine is the
  single source of truth — explain output, never recalculate):
  `reasoningTrace.ts`, `blockedHeirs.ts` (safe deterministic hijab cases only),
  `redFlags.ts` (severity info/caution/important + next step), and
  `pusaka/actionPlan.ts` ("Apa Perlu Dibuat Selepas Ini?" checklist).
- **Results page order:** header → estate breakdown → Peta Waris → key summary →
  penjelasan waris → Waris Yang Terhalang → reasoning trace → Perkara Yang
  Perlu Disemak → action plan → total bar → CTA/disclaimer sections.
- **Modern Amanah design system:** ivory base, emerald structure, gold accents
  only; tokens + utility classes in globals.css; ui components (Section,
  GeometricDivider, MotionReveal, AnimatedNumber, TrustBadge); subtle CSS/SVG
  Islamic geometric pattern; calm motion with prefers-reduced-motion fallbacks;
  44px touch targets; anti-slop rules (no glassmorphism, no fake Arabic, no
  mosque clip-art, no heavy shadows/gradients).
- **Homepage redesign:** hero ("Kira Faraid Dengan Jelas, Teratur & Mudah
  Difahami"), scenario cards, cara-membantu steps, trust section, contoh
  keputusan preview, disclaimer.
- **Wizard polish:** calmer stepper, animated conditional reveal, premium
  sticky mobile nav, improved Semakan Waris.
- **Trust pages:** /metodologi, /penafian, /privasi (no certification claims).
- **Premium funnel prep only:** tasteful CTAs ("Dapatkan Pusaka Pack",
  "Export PDF" as akan-datang/locked states). NO payment implementation.
- **Copy rules:** BM Malaysia, calm, no legal overclaim — "panduan awal",
  "untuk semakan", "sila sahkan dengan pihak berautoriti/profesional".

## 7. Out of scope for Phase 1

- Landing page copy/design (Phase 2), README/GitHub work (Phase 2)
- Payments, premium gating, PDF polish (Phase 3)
- Engine changes of any kind
- Accounts/documents flow changes

## 8. Testing (Phase 1a)

- Unit: `sharesToTiers` mapper — tier assignment for every heir key, grouping
  (×N), Baitulmal, si-mati gender variants, spouse tier for suami vs isteri.
- Component: Results renders all shares; tap-sync highlights + scrolls;
  totals unchanged from engine output.
- Existing engine tests untouched and green.
- Manual: mobile viewport (≤390px) — map tiers wrap cleanly with 6+ siblings.

## 9. Owner review notes

_Add your comments / additions below this line; they'll be folded into the
final spec before the implementation plan is written._

-
