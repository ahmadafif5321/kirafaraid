// KiraFaraid — Faraid (Islamic inheritance) engine types
// Madhab: Shafi'i (aligned with JAKIM e-Faraid practice in Malaysia)

export type Gender = "male" | "female";

/** All heir slots the engine understands. Counts are how many of each survive. */
export interface FaraidInput {
  /** Net distributable estate in RM, AFTER funeral, debts, wasiyyah and harta sepencarian. */
  estate: number;
  /** Gender of the deceased — decides whether the spouse is a husband or wife/wives. */
  deceasedGender: Gender;

  /** Surviving spouse present? For a male deceased this can be 1–4 wives (they share one portion). */
  hasSpouse: boolean;
  /** Number of wives (only relevant when deceased is male and hasSpouse). Defaults to 1. */
  wivesCount?: number;

  // Descendants
  sons: number;
  daughters: number;
  /** Son's sons (grandsons through a son). Only inherit when there is no son. */
  grandsons: number;
  /** Son's daughters (granddaughters through a son). */
  granddaughters: number;

  // Ascendants
  father: boolean;
  mother: boolean;
  /** Father's father. Inherits in the absence of the father. */
  paternalGrandfather: boolean;
  /** Father's mother. */
  paternalGrandmother: boolean;
  /** Mother's mother. */
  maternalGrandmother: boolean;

  // Collaterals
  fullBrothers: number;
  fullSisters: number;
  /** Consanguine — same father only. */
  paternalBrothers: number;
  paternalSisters: number;
  /** Uterine — same mother only. Brothers and sisters here share equally. */
  maternalSiblings: number;
}

/** A single heir's computed entitlement. */
export interface Share {
  /** Stable key, e.g. "wife", "son", "daughter", "father". */
  key: string;
  /** How many individuals share this portion. */
  count: number;
  /** The group's portion as an exact fraction of the estate [numerator, denominator]. */
  fraction: [number, number];
  /** Portion as a decimal in [0,1] for the whole group. */
  ratio: number;
  /** RM amount for the whole group. */
  amount: number;
  /** RM amount per individual in the group. */
  amountEach: number;
  /** How the share was derived. */
  reason: ShareReason;
  /** "fardh" = fixed Quranic share, "asabah" = residuary, "radd" = return of surplus, "baitulmal". */
  basis: "fardh" | "asabah" | "radd" | "fardh+radd" | "fardh+asabah" | "baitulmal";
}

export type ShareReason =
  | "spouse-with-descendant"
  | "spouse-no-descendant"
  | "father-fardh-with-male-descendant"
  | "father-fardh-plus-residue"
  | "father-asabah"
  | "grandfather-as-father"
  | "grandfather-muqasamah"
  | "akdariyya"
  | "mother-sixth"
  | "mother-third"
  | "mother-third-of-remainder" // Umariyyatayn
  | "grandmother-sixth"
  | "single-daughter-half"
  | "daughters-two-thirds"
  | "daughters-asabah-with-sons"
  | "granddaughters"
  | "granddaughter-sixth-complement"
  | "siblings-asabah"
  | "sisters-fardh"
  | "sister-asabah-with-daughter"
  | "maternal-siblings"
  | "awl"
  | "radd"
  | "baitulmal";

export interface FaraidResult {
  shares: Share[];
  /** True when total fixed shares exceeded the estate and were scaled down ('awl). */
  awlApplied: boolean;
  /** True when surplus was returned to fixed-share heirs (radd). */
  raddApplied: boolean;
  /** Base denominator used (asl al-mas'alah), after 'awl if any. */
  baseDenominator: number;
  /** Non-fatal advisories, e.g. rare combinations needing an officer's confirmation. */
  notes: string[];
  /** Echo of the estate used. */
  estate: number;
}
