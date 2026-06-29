# Effortless Wizard — Design

- **Date:** 2026-06-29
- **Status:** Approved design → ready for implementation plan
- **Project:** KiraFaraid (`~/Faraid/kirafaraid`)
- **Branch:** `feat/effortless-wizard` (off `main`; independent of the unmerged accounts work)

## 1. Goal

Make the faraid calculator wizard effortless for a non-expert Malaysian user on a phone:
show only the fields that can actually affect the result, explain every confusing heir term
in plain BM with an example, and confirm the entered heirs before calculating. The faraid
**engine is not changed** — the 76 passing tests stay green.

## 2. Scope

### In scope
- **Conditional field reveal** that mirrors the engine's blocking (hijab), so blocked heirs
  are hidden. Hidden fields reset to 0/false (result stays identical).
- **`?` help popover** on every confusing term, each with a plain-BM line + concrete example
  (BM/EN), from a new `heirHelp` dictionary.
- **Plain-language touches:** example hints under number fields; a pre-calculation
  **"Semakan Waris"** summary in plain BM.
- **Mobile polish:** larger tap targets, clearer spacing, sticky Back/Next.

### Out of scope (other UX specs later)
- Common-scenario one-tap templates; visual family-tree input/output; account/document-flow
  changes. (These were the other options in the brainstorm; each gets its own spec.)

## 3. Visibility rules (the core)

A pure function `fieldVisibility(form)` returns booleans, derived from these flags:
```
hasSon          = sons > 0
hasGrandson     = grandsons > 0
maleDescendant  = hasSon || hasGrandson
anyDescendant   = maleDescendant || daughters > 0 || granddaughters > 0
father, mother, grandfather (= paternalGrandfather && !father)
```

| Field(s) | Visible when |
|---|---|
| `grandsons`, `granddaughters` | `!hasSon` (a son blocks son's children) |
| `paternalGrandfather` (datuk) | `!father` |
| `paternalGrandmother` | `!father && !mother` |
| `maternalGrandmother` | `!mother` |
| `fullBrothers`, `fullSisters`, `paternalBrothers`, `paternalSisters` | `!maleDescendant && !father` |
| `maternalSiblings` | `!anyDescendant && !father && !grandfather` |
| **Step 4 (Siblings) shown** | any sibling field above is visible |
| `wivesCount` | `hasSpouse && deceasedGender === "male"` (already conditional today) |

Note: full/paternal siblings remain visible when only **daughters** exist (they inherit as
`asabah` with daughters) — only the *maternal* siblings hide there. This matches the engine.

### Reset-on-hide
A pure `zeroHiddenFields(form)` returns the form with every currently-hidden field set to
`0`/`false`. The wizard applies it on every change so hidden fields never carry stale values
and the "Semakan Waris" summary is accurate. Because the engine already blocks these heirs,
`calculateFaraid` produces the **same result** with or without zeroing (asserted by a test).

## 4. Help system

- `src/lib/faraid/heirHelp.ts`: `HEIR_HELP: Record<string, { bm: string; en: string }>` keyed
  by field name (e.g. `grandsons`, `maternalSiblings`, `paternalGrandmother`, `hartaSepencarian`,
  `wasiyyah`). Each value is one plain sentence **with an example**, e.g.
  `grandsons → "Anak lelaki kepada anak lelaki si mati. Contoh: anak kepada anak lelaki anda yang telah meninggal."`
- `src/components/InfoTip.tsx` (client): a small round `?` button that toggles a popover with
  the help text; closes on outside-click/Escape; accessible (`aria-label`, focusable). Mobile-friendly.
- `NumField`/`CheckField` in `Wizard.tsx` gain an optional `help?: string` prop that renders an
  `<InfoTip>` next to the label.

## 5. Plain-language touches

- Example placeholder/hint under number fields (e.g. `cth: 2`).
- **Semakan Waris** card on Step 5 (before "Kira"): renders the entered heirs as plain BM
  sentences from the (zeroed) form — e.g. *"Anda memasukkan: 1 isteri, 2 anak lelaki, 1 anak
  perempuan."* Built by a pure `summariseHeirs(form, lang)`.

## 6. Mobile polish

Larger touch targets (min 44px), more vertical spacing between fields, a sticky bottom
Back/Next bar on small screens, and bigger number inputs.

## 7. Architecture / files

- New: `src/lib/faraid/visibility.ts` (`fieldVisibility`, `zeroHiddenFields`, `summariseHeirs`)
  + `visibility.test.ts`; `src/lib/faraid/heirHelp.ts`; `src/components/InfoTip.tsx`.
- Modify: `src/components/Wizard.tsx` (consume visibility flags, gate fields/steps, zero hidden
  fields, add `help` to fields, render Semakan Waris, mobile classes).
- **Unchanged:** `src/lib/faraid/engine.ts` and all engine tests.

## 8. Testing

- Unit `fieldVisibility`: son→siblings+grandchildren hidden; father→datuk+siblings hidden;
  only-daughters→full/paternal siblings visible but maternal hidden; empty→all visible.
- Unit `zeroHiddenFields`: son + stale sibling counts → siblings zeroed.
- **Safety property test:** for a set of representative forms, `calculateFaraid(asInput(form))`
  equals `calculateFaraid(asInput(zeroHiddenFields(form)))` — proving hiding never changes a result.
- Unit `summariseHeirs`: correct BM sentence for a sample form.
- Playwright: enter a son → sibling & grandchild fields disappear; open a `?` popover and see
  the explanation; Step 5 shows the correct Semakan Waris; calculate → same result as before.

## 9. Acceptance criteria

1. Entering a son hides the grandchildren and sibling fields; entering a father hides the
   grandfather and sibling fields; the Siblings step disappears when empty.
2. Every confusing term has a working `?` help popover with a plain-BM explanation + example.
3. Step 5 shows a plain-BM "Semakan Waris" summary before calculating.
4. The wizard is comfortably usable on a phone (44px targets, sticky nav).
5. For any inputs, the computed shares are identical to the current wizard (engine untouched);
   all existing + new tests pass; production build clean.

## 10. Assumptions

- BM-default with EN toggle (existing i18n).
- No change to the optional Malaysian estate pre-step logic (only its fields get help text).
