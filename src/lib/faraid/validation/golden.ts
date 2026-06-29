// e-Faraid cross-validation — golden dataset.
//
// Each case is an authoritative inheritance scenario with its EXPECTED share for every
// heir, written as an exact fraction [numerator, denominator] of the whole estate.
// These are the standard Shafi'i / JAKIM e-Faraid worked answers (textbook canon:
// Umariyyatayn, al-Minbariyya 'awl-27, radd, asabah, etc.).
//
// HOW TO ADD A REAL e-Faraid CASE:
//   1. Run the scenario through JAKIM e-Faraid (https://www.e-faraid.com.my / jata negeri).
//   2. Add an entry below: the `input` heirs and the `expected` fraction e-Faraid gives each heir.
//   3. Run `npm run validate` (report) or `npm test` (gate). A mismatch means the engine
//      and e-Faraid disagree — investigate before trusting either.

import type { FaraidInput } from "../types";

export interface GoldenCase {
  id: string;
  source: string;
  input: Partial<FaraidInput>;
  /** heirKey -> [numerator, denominator] of the whole estate. Include "baitulmal" when relevant. */
  expected: Record<string, [number, number]>;
}

/** A zeroed FaraidInput; cases override only the heirs they need. */
export const DEFAULTS: FaraidInput = {
  estate: 0,
  deceasedGender: "male",
  hasSpouse: false,
  sons: 0,
  daughters: 0,
  grandsons: 0,
  granddaughters: 0,
  father: false,
  mother: false,
  paternalGrandfather: false,
  paternalGrandmother: false,
  maternalGrandmother: false,
  fullBrothers: 0,
  fullSisters: 0,
  paternalBrothers: 0,
  paternalSisters: 0,
  maternalSiblings: 0,
};

export const GOLDEN: GoldenCase[] = [
  // ── Spouse + children ────────────────────────────────────────────────
  {
    id: "husband-1daughter-radd",
    source: "Radd: husband 1/4, daughter takes the rest",
    input: { deceasedGender: "female", hasSpouse: true, daughters: 1 },
    expected: { husband: [1, 4], daughter: [3, 4] },
  },
  {
    id: "wife-1son",
    source: "Wife 1/8, son residue",
    input: { hasSpouse: true, sons: 1 },
    expected: { wife: [1, 8], son: [7, 8] },
  },
  {
    id: "wife-2sons-2daughters",
    source: "Wife 1/8, children 2:1",
    input: { hasSpouse: true, sons: 2, daughters: 2 },
    expected: { wife: [1, 8], son: [7, 12], daughter: [7, 24] },
  },
  {
    id: "2sons-3daughters",
    source: "Children only, asabah 2:1",
    input: { sons: 2, daughters: 3 },
    expected: { son: [4, 7], daughter: [3, 7] },
  },
  {
    id: "wife-son-daughter-mother-father",
    source: "Full house: spouse + both parents + a son and daughter",
    input: { hasSpouse: true, sons: 1, daughters: 1, mother: true, father: true },
    expected: { wife: [1, 8], mother: [1, 6], father: [1, 6], son: [13, 36], daughter: [13, 72] },
  },

  // ── Parents & ascendants ─────────────────────────────────────────────
  {
    id: "father-mother-1son",
    source: "Father 1/6, mother 1/6, son residue",
    input: { sons: 1, father: true, mother: true },
    expected: { father: [1, 6], mother: [1, 6], son: [2, 3] },
  },
  {
    id: "1daughter-father-mother",
    source: "Daughter 1/2, mother 1/6, father 1/6+residue",
    input: { daughters: 1, father: true, mother: true },
    expected: { daughter: [1, 2], mother: [1, 6], father: [1, 3] },
  },
  {
    id: "2daughters-father-mother",
    source: "Daughters 2/3, mother 1/6, father 1/6",
    input: { daughters: 2, father: true, mother: true },
    expected: { daughter: [2, 3], mother: [1, 6], father: [1, 6] },
  },
  {
    id: "mother-father-only",
    source: "Mother 1/3, father residue 2/3",
    input: { father: true, mother: true },
    expected: { mother: [1, 3], father: [2, 3] },
  },
  {
    id: "grandfather-1son",
    source: "Grandfather replaces father: 1/6, son residue",
    input: { sons: 1, paternalGrandfather: true },
    expected: { grandfather: [1, 6], son: [5, 6] },
  },
  {
    id: "matgrandmother-father-son",
    source: "Maternal grandmother 1/6 (no mother), father 1/6, son residue",
    input: { sons: 1, father: true, maternalGrandmother: true },
    expected: { grandmother: [1, 6], father: [1, 6], son: [2, 3] },
  },
  {
    id: "both-grandmothers-son",
    source: "Two grandmothers share 1/6, son residue",
    input: { sons: 1, paternalGrandmother: true, maternalGrandmother: true },
    expected: { grandmother: [1, 6], son: [5, 6] },
  },

  // ── Umariyyatayn ─────────────────────────────────────────────────────
  {
    id: "umariyyatayn-husband",
    source: "Umariyyatayn: husband 1/2, mother 1/6, father 1/3",
    input: { deceasedGender: "female", hasSpouse: true, father: true, mother: true },
    expected: { husband: [1, 2], mother: [1, 6], father: [1, 3] },
  },
  {
    id: "umariyyatayn-wife",
    source: "Umariyyatayn: wife 1/4, mother 1/4, father 1/2",
    input: { hasSpouse: true, father: true, mother: true },
    expected: { wife: [1, 4], mother: [1, 4], father: [1, 2] },
  },

  // ── 'Awl ─────────────────────────────────────────────────────────────
  {
    id: "husband-1fullsister",
    source: "Exact: husband 1/2, full sister 1/2",
    input: { deceasedGender: "female", hasSpouse: true, fullSisters: 1 },
    expected: { husband: [1, 2], fullSister: [1, 2] },
  },
  {
    id: "husband-2fullsisters-awl7",
    source: "'Awl 6->7: husband 3/7, sisters 4/7",
    input: { deceasedGender: "female", hasSpouse: true, fullSisters: 2 },
    expected: { husband: [3, 7], fullSister: [4, 7] },
  },
  {
    id: "husband-2fullsisters-mother-awl8",
    source: "'Awl 6->8: husband 3/8, sisters 1/2, mother 1/8",
    input: { deceasedGender: "female", hasSpouse: true, fullSisters: 2, mother: true },
    expected: { husband: [3, 8], fullSister: [1, 2], mother: [1, 8] },
  },
  {
    id: "minbariyya-awl27",
    source: "al-Minbariyya 'awl 24->27: wife 1/9, 2 daughters 16/27, father 4/27, mother 4/27",
    input: { hasSpouse: true, daughters: 2, father: true, mother: true },
    expected: { wife: [1, 9], daughter: [16, 27], father: [4, 27], mother: [4, 27] },
  },
  {
    id: "shurayhiyyah-awl10",
    source: "'Awl 6->10: husband 3/10, 2 full sisters 2/5, 2 maternal 1/5, mother 1/10",
    input: { deceasedGender: "female", hasSpouse: true, fullSisters: 2, maternalSiblings: 2, mother: true },
    expected: { husband: [3, 10], fullSister: [2, 5], maternalSibling: [1, 5], mother: [1, 10] },
  },

  // ── Radd ─────────────────────────────────────────────────────────────
  {
    id: "mother-2daughters-radd",
    source: "Radd: daughters 4/5, mother 1/5",
    input: { daughters: 2, mother: true },
    expected: { daughter: [4, 5], mother: [1, 5] },
  },
  {
    id: "wife-mother-2daughters-radd",
    source: "Radd excluding spouse: wife 1/8, daughters 7/10, mother 7/40",
    input: { hasSpouse: true, daughters: 2, mother: true },
    expected: { wife: [1, 8], daughter: [7, 10], mother: [7, 40] },
  },
  {
    id: "grandmother-1daughter-radd",
    source: "Radd: daughter 3/4, grandmother 1/4",
    input: { daughters: 1, maternalGrandmother: true },
    expected: { daughter: [3, 4], grandmother: [1, 4] },
  },

  // ── Siblings with daughters (asabah edge cases) ──────────────────────
  {
    id: "1daughter-fullbrother",
    source: "Daughter 1/2, full brother takes residue (not blocked by a daughter)",
    input: { daughters: 1, fullBrothers: 1 },
    expected: { daughter: [1, 2], fullBrother: [1, 2] },
  },
  {
    id: "2daughters-fullbrother",
    source: "Daughters 2/3, full brother residue 1/3",
    input: { daughters: 2, fullBrothers: 1 },
    expected: { daughter: [2, 3], fullBrother: [1, 3] },
  },
  {
    id: "1daughter-fullsister-maaalghair",
    source: "Asabah ma'a al-ghair: daughter 1/2, full sister takes residue",
    input: { daughters: 1, fullSisters: 1 },
    expected: { daughter: [1, 2], fullSister: [1, 2] },
  },
  {
    id: "1daughter-fullbrother-fullsister",
    source: "Daughter 1/2, full brother+sister split residue 2:1",
    input: { daughters: 1, fullBrothers: 1, fullSisters: 1 },
    expected: { daughter: [1, 2], fullBrother: [1, 3], fullSister: [1, 6] },
  },
  {
    id: "1daughter-2granddaughters-fullbrother",
    source: "Daughter 1/2, granddaughters 1/6 complement, full brother residue 1/3",
    input: { daughters: 1, granddaughters: 2, fullBrothers: 1 },
    expected: { daughter: [1, 2], granddaughter: [1, 6], fullBrother: [1, 3] },
  },

  // ── Maternal siblings ────────────────────────────────────────────────
  {
    id: "husband-mother-2maternal",
    source: "Husband 1/2, mother 1/6, two maternal siblings share 1/3",
    input: { deceasedGender: "female", hasSpouse: true, mother: true, maternalSiblings: 2 },
    expected: { husband: [1, 2], mother: [1, 6], maternalSibling: [1, 3] },
  },

  // ── No eligible residuary -> Baitulmal ───────────────────────────────
  {
    id: "wife-only-baitulmal",
    source: "Wife 1/4, remainder to Baitulmal",
    input: { hasSpouse: true },
    expected: { wife: [1, 4], baitulmal: [3, 4] },
  },
  {
    id: "husband-only-baitulmal",
    source: "Husband 1/2, remainder to Baitulmal",
    input: { deceasedGender: "female", hasSpouse: true },
    expected: { husband: [1, 2], baitulmal: [1, 2] },
  },

  // ── al-Jadd wal-Ikhwah (grandfather with siblings, Shafi'i/Zayd method) ──
  {
    id: "jadd-1fullbrother",
    source: "GF + 1 full brother: muqasamah beats 1/3 -> 1/2 each",
    input: { paternalGrandfather: true, fullBrothers: 1 },
    expected: { grandfather: [1, 2], fullBrother: [1, 2] },
  },
  {
    id: "jadd-2fullbrothers",
    source: "GF + 2 full brothers: muqasamah = 1/3 each",
    input: { paternalGrandfather: true, fullBrothers: 2 },
    expected: { grandfather: [1, 3], fullBrother: [2, 3] },
  },
  {
    id: "jadd-3fullbrothers",
    source: "GF + 3 full brothers: GF takes 1/3 (muqasamah worse), brothers 2/3",
    input: { paternalGrandfather: true, fullBrothers: 3 },
    expected: { grandfather: [1, 3], fullBrother: [2, 3] },
  },
  {
    id: "jadd-fullbrother-fullsister",
    source: "GF + brother + sister: muqasamah 2:1:1 -> GF 2/5",
    input: { paternalGrandfather: true, fullBrothers: 1, fullSisters: 1 },
    expected: { grandfather: [2, 5], fullBrother: [2, 5], fullSister: [1, 5] },
  },
  {
    id: "jadd-1fullsister",
    source: "GF + 1 full sister: muqasamah -> GF 2/3, sister 1/3",
    input: { paternalGrandfather: true, fullSisters: 1 },
    expected: { grandfather: [2, 3], fullSister: [1, 3] },
  },
  {
    id: "jadd-2fullsisters",
    source: "GF + 2 full sisters: muqasamah -> GF 1/2, sisters 1/2",
    input: { paternalGrandfather: true, fullSisters: 2 },
    expected: { grandfather: [1, 2], fullSister: [1, 2] },
  },
  {
    id: "jadd-wife-2fullbrothers",
    source: "Wife 1/4 + GF + 2 full brothers: GF 1/4, brothers 1/2",
    input: { hasSpouse: true, paternalGrandfather: true, fullBrothers: 2 },
    expected: { wife: [1, 4], grandfather: [1, 4], fullBrother: [1, 2] },
  },
  {
    id: "jadd-mother-1fullbrother",
    source: "Mother 1/3 + GF + 1 full brother: each 1/3",
    input: { mother: true, paternalGrandfather: true, fullBrothers: 1 },
    expected: { mother: [1, 3], grandfather: [1, 3], fullBrother: [1, 3] },
  },
  {
    id: "jadd-mother-3fullbrothers",
    source: "Mother 1/6 + GF (1/3 of remainder) + 3 full brothers",
    input: { mother: true, paternalGrandfather: true, fullBrothers: 3 },
    expected: { mother: [1, 6], grandfather: [5, 18], fullBrother: [5, 9] },
  },
  {
    id: "jadd-husband-mother-3fullbrothers",
    source: "GF takes 1/6 of whole (best option): husband 1/2, mother 1/6, GF 1/6, brothers 1/6",
    input: { deceasedGender: "female", hasSpouse: true, mother: true, paternalGrandfather: true, fullBrothers: 3 },
    expected: { husband: [1, 2], mother: [1, 6], grandfather: [1, 6], fullBrother: [1, 6] },
  },
  {
    id: "akdariyya",
    source: "Akdariyya: husband 1/3, mother 2/9, GF 8/27, sister 4/27",
    input: { deceasedGender: "female", hasSpouse: true, mother: true, paternalGrandfather: true, fullSisters: 1 },
    expected: { husband: [1, 3], mother: [2, 9], grandfather: [8, 27], fullSister: [4, 27] },
  },
  {
    id: "jadd-1paternalbrother",
    source: "GF + 1 paternal brother behaves like a full brother",
    input: { paternalGrandfather: true, paternalBrothers: 1 },
    expected: { grandfather: [1, 2], paternalBrother: [1, 2] },
  },
  {
    id: "jadd-fullbrother-counts-paternal",
    source: "GF + full brother + paternal brother: paternal crowds GF then is excluded",
    input: { paternalGrandfather: true, fullBrothers: 1, paternalBrothers: 1 },
    expected: { grandfather: [1, 3], fullBrother: [2, 3] },
  },

  // ── al-Mu'addah (grandfather + full sister + paternal siblings) ──────────
  {
    id: "muaddah-fullsister-paternalbrother",
    source: "Mu'addah: GF 2/5, full sister 1/2, paternal brother 1/10 (the textbook case)",
    input: { paternalGrandfather: true, fullSisters: 1, paternalBrothers: 1 },
    expected: { grandfather: [2, 5], fullSister: [1, 2], paternalBrother: [1, 10] },
  },
  {
    id: "muaddah-2fullsisters-paternalbrother",
    source: "Mu'addah: 2 full sisters fill 2/3, paternal brother counted then excluded (0)",
    input: { paternalGrandfather: true, fullSisters: 2, paternalBrothers: 1 },
    expected: { grandfather: [1, 3], fullSister: [2, 3] },
  },
  {
    id: "muaddah-fullsister-2paternalbrothers",
    source: "Mu'addah: GF drops to 1/3, full sister 1/2, paternal brothers 1/6",
    input: { paternalGrandfather: true, fullSisters: 1, paternalBrothers: 2 },
    expected: { grandfather: [1, 3], fullSister: [1, 2], paternalBrother: [1, 6] },
  },
  {
    id: "muaddah-fullsister-paternalsister",
    source: "Mu'addah: GF 1/2, full sister 1/2, paternal sister excluded (0)",
    input: { paternalGrandfather: true, fullSisters: 1, paternalSisters: 1 },
    expected: { grandfather: [1, 2], fullSister: [1, 2] },
  },
  {
    id: "muaddah-fullsister-3paternalsisters",
    source: "Mu'addah: GF 1/3, full sister 1/2, paternal sisters complete to 2/3 (1/6)",
    input: { paternalGrandfather: true, fullSisters: 1, paternalSisters: 3 },
    expected: { grandfather: [1, 3], fullSister: [1, 2], paternalSister: [1, 6] },
  },
];
