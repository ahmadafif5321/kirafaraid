# Effortless Wizard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the faraid wizard effortless — hide heirs the engine would block, add plain-BM `?` help with examples on every confusing term, and a pre-calc "Semakan Waris" summary — without changing the faraid engine.

**Architecture:** A new pure module `src/lib/faraid/visibility.ts` derives field-visibility flags from the wizard form (mirroring the engine's hijab) and zeroes hidden fields; `Wizard.tsx` consumes it to gate fields/steps. A `heirHelp` dictionary + an `InfoTip` popover add inline help. The engine and its tests are untouched.

**Tech Stack:** Next.js 16, TypeScript, Tailwind, React 19, vitest, Playwright. BM-default + EN toggle.

## Global Constraints

- Do NOT modify `src/lib/faraid/engine.ts` — the 76 existing tests must stay green.
- BM-default, emerald/teal theme, mobile-first — match the existing wizard.
- Hidden fields reset to `0`/`false`; the computed result must be identical to the current wizard for any input.
- Run `npm test` and `npx tsc --noEmit` green before each task's commit. Dev server runs in tmux on `:3939`; use `tsc --noEmit` for typechecks (not `next build`) to avoid disturbing it; pass `DATABASE_URL=postgres://kirafaraid:kirafaraid@localhost:5439/kirafaraid` to vitest only if a DB test needs it (none here).

---

### Task 1: Visibility logic (pure, with safety proof)

**Files:**
- Create: `src/lib/faraid/visibility.ts`
- Test: `src/lib/faraid/visibility.test.ts`

**Interfaces:**
- Produces:
  - `type HeirForm = Omit<FaraidInput, "estate">`
  - `fieldVisibility(f: HeirForm): VisibilityFlags` where `VisibilityFlags = { grandchildren, grandfather, paternalGrandmother, maternalGrandmother, agnaticSiblings, maternalSiblings, siblingsStep, wivesCount }` (all `boolean`)
  - `zeroHiddenFields(f: HeirForm): HeirForm`
  - `summariseHeirs(f: HeirForm, lang: Lang): string`

- [ ] **Step 1: Write the failing test** `src/lib/faraid/visibility.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { fieldVisibility, zeroHiddenFields, summariseHeirs, type HeirForm } from "./visibility";
import { calculateFaraid } from "./engine";
import type { FaraidInput } from "./types";

const base: HeirForm = {
  deceasedGender: "male", hasSpouse: false, wivesCount: 1, sons: 0, daughters: 0,
  grandsons: 0, granddaughters: 0, father: false, mother: false,
  paternalGrandfather: false, paternalGrandmother: false, maternalGrandmother: false,
  fullBrothers: 0, fullSisters: 0, paternalBrothers: 0, paternalSisters: 0, maternalSiblings: 0,
};
const f = (o: Partial<HeirForm>): HeirForm => ({ ...base, ...o });
const toInput = (h: HeirForm): FaraidInput => ({ ...h, estate: 240000 });

describe("fieldVisibility", () => {
  it("hides grandchildren and all siblings when there is a son", () => {
    const v = fieldVisibility(f({ sons: 1 }));
    expect(v.grandchildren).toBe(false);
    expect(v.agnaticSiblings).toBe(false);
    expect(v.maternalSiblings).toBe(false);
    expect(v.siblingsStep).toBe(false);
  });
  it("hides grandfather and all siblings when the father is alive", () => {
    const v = fieldVisibility(f({ father: true }));
    expect(v.grandfather).toBe(false);
    expect(v.agnaticSiblings).toBe(false);
    expect(v.maternalSiblings).toBe(false);
  });
  it("keeps full/paternal siblings visible with only daughters, but hides maternal", () => {
    const v = fieldVisibility(f({ daughters: 2 }));
    expect(v.agnaticSiblings).toBe(true);
    expect(v.maternalSiblings).toBe(false);
    expect(v.siblingsStep).toBe(true);
  });
  it("shows everything when no blockers", () => {
    const v = fieldVisibility(base);
    expect(v.grandchildren && v.grandfather && v.agnaticSiblings && v.maternalSiblings).toBe(true);
  });
});

describe("zeroHiddenFields", () => {
  it("zeroes stale sibling/grandchild counts when a son is present", () => {
    const z = zeroHiddenFields(f({ sons: 1, fullBrothers: 3, grandsons: 2 }));
    expect(z.fullBrothers).toBe(0);
    expect(z.grandsons).toBe(0);
    expect(z.sons).toBe(1);
  });
});

describe("safety: hiding never changes the result", () => {
  const cases: Partial<HeirForm>[] = [
    { hasSpouse: true, sons: 2, daughters: 1, fullBrothers: 3, grandsons: 2 },
    { father: true, mother: true, sons: 1, paternalGrandfather: true, maternalSiblings: 4 },
    { daughters: 2, fullSisters: 1, maternalSiblings: 2, paternalGrandmother: true },
    { hasSpouse: true, deceasedGender: "female", fullBrothers: 1, paternalGrandfather: true },
  ];
  for (const [i, c] of cases.entries()) {
    it(`case ${i} is invariant to zeroing hidden fields`, () => {
      const raw = calculateFaraid(toInput(f(c)));
      const zeroed = calculateFaraid(toInput(zeroHiddenFields(f(c))));
      expect(zeroed.shares.map((s) => [s.key, s.amount])).toEqual(raw.shares.map((s) => [s.key, s.amount]));
    });
  }
});

describe("summariseHeirs", () => {
  it("lists present heirs in plain BM", () => {
    const s = summariseHeirs(f({ hasSpouse: true, sons: 2, daughters: 1 }), "bm");
    expect(s).toContain("isteri");
    expect(s).toContain("2 anak lelaki");
    expect(s).toContain("1 anak perempuan");
  });
});
```

- [ ] **Step 2: Run test to verify it fails** — `npx vitest run src/lib/faraid/visibility.test.ts` → FAIL (module missing).

- [ ] **Step 3: Implement** `src/lib/faraid/visibility.ts`:
```ts
import type { FaraidInput } from "./types";
import { heirLabel, type Lang } from "./explain";

export type HeirForm = Omit<FaraidInput, "estate">;

export interface VisibilityFlags {
  grandchildren: boolean;
  grandfather: boolean;
  paternalGrandmother: boolean;
  maternalGrandmother: boolean;
  agnaticSiblings: boolean; // full + paternal brothers/sisters
  maternalSiblings: boolean;
  siblingsStep: boolean;
  wivesCount: boolean;
}

export function fieldVisibility(f: HeirForm): VisibilityFlags {
  const hasSon = f.sons > 0;
  const hasGrandson = !hasSon && f.grandsons > 0; // a son blocks son's children
  const maleDescendant = hasSon || hasGrandson;
  const hasGranddaughter = !hasSon && f.granddaughters > 0;
  const anyDescendant = maleDescendant || f.daughters > 0 || hasGranddaughter;
  const grandfather = !f.father && f.paternalGrandfather;
  const agnaticSiblings = !maleDescendant && !f.father;
  const maternalSiblings = !anyDescendant && !f.father && !grandfather;
  return {
    grandchildren: !hasSon,
    grandfather: !f.father,
    paternalGrandmother: !f.father && !f.mother,
    maternalGrandmother: !f.mother,
    agnaticSiblings,
    maternalSiblings,
    siblingsStep: agnaticSiblings || maternalSiblings,
    wivesCount: f.hasSpouse && f.deceasedGender === "male",
  };
}

export function zeroHiddenFields(f: HeirForm): HeirForm {
  const v = fieldVisibility(f);
  return {
    ...f,
    grandsons: v.grandchildren ? f.grandsons : 0,
    granddaughters: v.grandchildren ? f.granddaughters : 0,
    paternalGrandfather: v.grandfather ? f.paternalGrandfather : false,
    paternalGrandmother: v.paternalGrandmother ? f.paternalGrandmother : false,
    maternalGrandmother: v.maternalGrandmother ? f.maternalGrandmother : false,
    fullBrothers: v.agnaticSiblings ? f.fullBrothers : 0,
    fullSisters: v.agnaticSiblings ? f.fullSisters : 0,
    paternalBrothers: v.agnaticSiblings ? f.paternalBrothers : 0,
    paternalSisters: v.agnaticSiblings ? f.paternalSisters : 0,
    maternalSiblings: v.maternalSiblings ? f.maternalSiblings : 0,
    wivesCount: v.wivesCount ? f.wivesCount : 1,
  };
}

export function summariseHeirs(f: HeirForm, lang: Lang): string {
  const parts: string[] = [];
  const addN = (key: string, count: number) => {
    if (count > 0) parts.push(`${count} ${heirLabel(key, lang).toLowerCase()}`);
  };
  const addB = (key: string, b: boolean) => {
    if (b) parts.push(heirLabel(key, lang).toLowerCase());
  };
  if (f.hasSpouse) {
    parts.push(
      f.deceasedGender === "female"
        ? heirLabel("husband", lang).toLowerCase()
        : `${f.wivesCount} ${heirLabel("wife", lang).toLowerCase()}`,
    );
  }
  addN("son", f.sons);
  addN("daughter", f.daughters);
  addN("grandson", f.grandsons);
  addN("granddaughter", f.granddaughters);
  addB("father", f.father);
  addB("mother", f.mother);
  addB("grandfather", f.paternalGrandfather);
  if (f.paternalGrandmother || f.maternalGrandmother) parts.push(heirLabel("grandmother", lang).toLowerCase());
  addN("fullBrother", f.fullBrothers);
  addN("fullSister", f.fullSisters);
  addN("paternalBrother", f.paternalBrothers);
  addN("paternalSister", f.paternalSisters);
  addN("maternalSibling", f.maternalSiblings);
  if (parts.length === 0) return lang === "bm" ? "Tiada waris dimasukkan." : "No heirs entered.";
  return parts.join(", ");
}
```

- [ ] **Step 4: Run test to verify it passes** — `npx vitest run src/lib/faraid/visibility.test.ts` → PASS (all, incl. the invariance proof).
- [ ] **Step 5: Full suite stays green** — `npx vitest run` → all pass.
- [ ] **Step 6: Commit** — `git add -A && git commit -m "feat: wizard field-visibility logic (hijab-mirrored) + safety proof"`.

---

### Task 2: Help dictionary + InfoTip popover

**Files:**
- Create: `src/lib/faraid/heirHelp.ts`, `src/components/InfoTip.tsx`
- Test: `src/lib/faraid/heirHelp.test.ts`

**Interfaces:**
- Produces: `HEIR_HELP: Record<string, { bm: string; en: string }>` (keys are wizard field names) and `<InfoTip text={string} />` (a `?` button toggling a popover).

- [ ] **Step 1: Write the failing test** `src/lib/faraid/heirHelp.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { HEIR_HELP } from "./heirHelp";

describe("HEIR_HELP", () => {
  it("covers the confusing terms with BM text containing an example", () => {
    for (const key of ["grandsons", "granddaughters", "maternalSiblings", "paternalGrandmother", "hartaSepencarian", "wasiyyah"]) {
      expect(HEIR_HELP[key], `missing help for ${key}`).toBeTruthy();
      expect(HEIR_HELP[key].bm.length).toBeGreaterThan(10);
    }
    expect(HEIR_HELP.grandsons.bm.toLowerCase()).toContain("contoh");
  });
});
```
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** `src/lib/faraid/heirHelp.ts`:
```ts
export const HEIR_HELP: Record<string, { bm: string; en: string }> = {
  grandsons: {
    bm: "Anak lelaki kepada anak lelaki si mati. Contoh: anak lelaki kepada anak lelaki anda yang telah meninggal dunia.",
    en: "A son of the deceased's son. Example: the son of your son who has passed away.",
  },
  granddaughters: {
    bm: "Anak perempuan kepada anak lelaki si mati. Contoh: anak perempuan kepada anak lelaki anda yang telah meninggal.",
    en: "A daughter of the deceased's son.",
  },
  paternalGrandfather: {
    bm: "Bapa kepada bapa si mati (datuk sebelah bapa). Hanya mewarisi jika bapa si mati telah tiada.",
    en: "The deceased's father's father; inherits only if the father has died.",
  },
  paternalGrandmother: {
    bm: "Ibu kepada bapa si mati (nenek sebelah bapa).",
    en: "The deceased's father's mother.",
  },
  maternalGrandmother: {
    bm: "Ibu kepada ibu si mati (nenek sebelah ibu).",
    en: "The deceased's mother's mother.",
  },
  fullBrothers: {
    bm: "Adik-beradik lelaki yang berkongsi ibu DAN bapa yang sama dengan si mati (seibu sebapa).",
    en: "Brothers who share both the same mother and father as the deceased.",
  },
  fullSisters: {
    bm: "Adik-beradik perempuan seibu sebapa (ibu dan bapa yang sama).",
    en: "Sisters who share both parents with the deceased.",
  },
  paternalBrothers: {
    bm: "Adik-beradik lelaki yang berkongsi BAPA sahaja (lain ibu).",
    en: "Brothers who share only the father (different mother).",
  },
  paternalSisters: {
    bm: "Adik-beradik perempuan sebapa sahaja (lain ibu).",
    en: "Sisters who share only the father.",
  },
  maternalSiblings: {
    bm: "Adik-beradik (lelaki atau perempuan) yang berkongsi IBU sahaja (lain bapa).",
    en: "Siblings (any gender) who share only the mother.",
  },
  hartaSepencarian: {
    bm: "Harta yang diperoleh bersama sepanjang perkahwinan. Bahagian pasangan diasingkan dahulu sebelum faraid. Contoh: rumah yang dibeli bersama suami isteri.",
    en: "Property acquired jointly during the marriage; the spouse's share is set aside before faraid.",
  },
  wasiyyah: {
    bm: "Wasiat — pemberian kepada bukan waris, maksimum 1/3 daripada harta.",
    en: "A bequest to a non-heir, capped at one-third of the estate.",
  },
};
```
- [ ] **Step 4: Implement** `src/components/InfoTip.tsx`:
```tsx
"use client";
import { useState, useRef, useEffect } from "react";

export default function InfoTip({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent && e.key === "Escape") return setOpen(false);
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onDoc);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onDoc);
    };
  }, [open]);
  return (
    <span ref={ref} className="relative inline-block align-middle">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Bantuan"
        className="ml-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full border border-emerald-400 text-[10px] font-bold text-emerald-600 hover:bg-emerald-50"
      >
        ?
      </button>
      {open && (
        <span className="absolute left-0 top-6 z-20 block w-60 rounded-lg border border-gray-200 bg-white p-2.5 text-xs leading-relaxed text-gray-600 shadow-lg">
          {text}
        </span>
      )}
    </span>
  );
}
```
- [ ] **Step 5: Run** `npx vitest run src/lib/faraid/heirHelp.test.ts` → PASS; `npx tsc --noEmit` → exit 0.
- [ ] **Step 6: Commit** — `git add -A && git commit -m "feat: heir help dictionary + InfoTip popover"`.

---

### Task 3: Wizard integration (conditional reveal, help, Semakan Waris, mobile)

**Files:**
- Modify: `src/components/Wizard.tsx`

**Interfaces:**
- Consumes: `fieldVisibility`, `zeroHiddenFields`, `summariseHeirs` (Task 1); `HEIR_HELP` + `InfoTip` (Task 2).

- [ ] **Step 1: Imports + visibility wiring.** At the top of `Wizard.tsx` add:
```tsx
import { fieldVisibility, zeroHiddenFields, summariseHeirs } from "@/lib/faraid/visibility";
import { HEIR_HELP } from "@/lib/faraid/heirHelp";
import InfoTip from "./InfoTip";
```
Inside `Wizard()`, after `const set = ...`, add an effect that zeroes hidden fields whenever the form changes, and derive `vis`:
```tsx
// Keep blocked heirs at 0 so the summary/result are clean (engine blocks them anyway).
useEffect(() => {
  setForm((prev) => {
    const z = zeroHiddenFields(prev);
    // shallow-equal guard to avoid an update loop
    const changed = (Object.keys(z) as (keyof typeof z)[]).some((k) => z[k] !== prev[k]);
    return changed ? { ...prev, ...z } : prev;
  });
}, [form]);
const vis = fieldVisibility(form);
```

- [ ] **Step 2: Add `help` to field helpers.** Give `NumField` and `CheckField` an optional `help?: string` prop and render `{help && <InfoTip text={help} />}` inside the `<label>` (right of the label text). Example for `NumField`'s label line:
```tsx
<label className={labelCls}>{label}{help && <InfoTip text={help} />}</label>
```
(Apply the same to `CheckField`'s label span.)

- [ ] **Step 3: Gate fields with `vis` and pass help.** In the step JSX:
  - Step 2 grandchildren block: wrap the grandsons/granddaughters fields in `{vis.grandchildren && (…)}`, and pass `help={HEIR_HELP.grandsons.[lang]}` etc. (use `lang === "bm" ? HEIR_HELP.grandsons.bm : HEIR_HELP.grandsons.en`).
  - Step 3: wrap `paternalGrandfather` in `{vis.grandfather && …}`, `paternalGrandmother` in `{vis.paternalGrandmother && …}`, `maternalGrandmother` in `{vis.maternalGrandmother && …}`; add `help` from `HEIR_HELP`.
  - Step 4 (siblings): wrap the full/paternal sibling fields in `{vis.agnaticSiblings && …}` and the maternal field in `{vis.maternalSiblings && …}`; add help from `HEIR_HELP`.
  - Wives count: already gated by `form.hasSpouse && deceasedGender === "male"` — leave as is.
  - The estate pre-step: add `help={HEIR_HELP.hartaSepencarian…}` and `help={HEIR_HELP.wasiyyah…}` to those fields.

- [ ] **Step 4: Skip the empty Siblings step.** Replace the fixed `TOTAL_STEPS = 5` / step navigation so Step 4 is skipped when `!vis.siblingsStep`. Minimal approach: in the Next/Back handlers, when moving to step 4 and `!vis.siblingsStep`, jump to step 5 (and back from 5 to 3). Add near the handlers:
```tsx
const nextStep = () => setStep((s) => (s + 1 === 4 && !vis.siblingsStep ? 5 : s + 1));
const prevStep = () => setStep((s) => (s - 1 === 4 && !vis.siblingsStep ? 3 : s - 1));
```
and use `nextStep`/`prevStep` for the Back/Next buttons.

- [ ] **Step 5: Semakan Waris summary on Step 5.** Above the "Kira" button render:
```tsx
<div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 mb-4">
  <p className="text-xs font-semibold text-emerald-800 mb-1">{t(lang, "Semakan Waris", "Heir review")}</p>
  <p className="text-sm text-emerald-900">{summariseHeirs(zeroHiddenFields(form), lang)}</p>
</div>
```

- [ ] **Step 6: Mobile polish.** Add `min-h-[44px]` to the Back/Next/Kira buttons and `gap-4`/`py-3` spacing on field containers; make the Back/Next bar `sticky bottom-0 bg-white/95 backdrop-blur py-3` on small screens.

- [ ] **Step 7: Typecheck + manual QA.** `npx tsc --noEmit` → exit 0. Then with the tmux dev server on `:3939`, run this Playwright check:
```js
// verify.mjs (run from project root: node verify.mjs; rm after)
import { chromium } from "playwright";
const B = "http://localhost:3939";
const b = await chromium.launch();
const p = await b.newContext({ viewport: { width: 420, height: 900 }, isMobile: true }).then((c) => c.newPage());
await p.goto(B + "/kira", { waitUntil: "networkidle" });
// step 1 -> step 2
await p.getByRole("button", { name: /Seterusnya/ }).click();
await p.getByRole("spinbutton").nth(0).fill("1"); // sons = 1
// open a help popover
await p.getByRole("button", { name: "Bantuan" }).first().click();
const body = await p.textContent("body");
console.log("help popover text present:", /Anak|son/i.test(body));
// advance: with a son, siblings step should be skipped (3 -> 5)
await p.getByRole("button", { name: /Seterusnya/ }).click(); // ->3
await p.getByRole("button", { name: /Seterusnya/ }).click(); // ->5 (skips 4)
const onEstate = await p.getByText(/Nilai harta|Semakan Waris/).count();
console.log("reached estate/summary step:", onEstate > 0);
console.log("Semakan Waris shows son:", (await p.textContent("body")).includes("anak lelaki"));
await b.close();
```
Expected: help popover present; siblings step skipped; "Semakan Waris" shows "1 anak lelaki".

- [ ] **Step 8: Full suite + commit.** `npx vitest run` → all green. `git add -A && git commit -m "feat: effortless wizard — conditional fields, inline help, Semakan Waris, mobile"`.

---

## Self-review notes
- Spec coverage: §3 visibility rules → Task 1 (`fieldVisibility`/`zeroHiddenFields`, incl. only-daughters case + invariance proof); §4 help → Task 2 (`HEIR_HELP` + `InfoTip`) wired in Task 3 Step 2-3; §5 plain language → Task 3 Step 5 (`summariseHeirs`); §6 mobile → Task 3 Step 6; §8 safety test → Task 1 Step 1 (invariance block) + Task 3 Step 7 Playwright. Engine untouched (constraint).
- Type consistency: `HeirForm`, `VisibilityFlags`, `fieldVisibility/zeroHiddenFields/summariseHeirs` names match between Task 1 definition and Task 3 usage; `HEIR_HELP` keys match the field names referenced in Task 3.
- No placeholders: all code shown; the only prose-described edits (Task 3 Steps 3/6) name exact fields/flags and the help keys to use.
