// KiraFaraid — Peta Waris mapper.
//
// Turns an engine FaraidResult into a tiered, presentation-ready structure
// ("the family map"): the deceased in the centre, with heirs grouped into
// generational tiers. Pure and deterministic so it can be unit-tested without
// touching React. All heir wording flows through explain.ts (heirLabel,
// fractionText) so BM/EN stays the single source of truth.

import type { FaraidInput, FaraidResult, Share } from "./types";
import { heirLabel, fractionText } from "./explain";

export type TierId =
  | "ibubapa"
  | "datuk-nenek"
  | "simati-pasangan"
  | "anak"
  | "cucu"
  | "adik-beradik"
  | "baitulmal";

/** Which silhouette a heir is drawn with — never a colour, just a shape cue. */
export type HeirIconKind = "male" | "female" | "neutral" | "institution";

export interface PetaNode {
  /** Share key, e.g. "wife"; "__deceased" for the si-mati node. */
  key: string;
  labelBm: string;
  labelEn: string;
  /** Which icon the presentation layer draws for this node. */
  icon: HeirIconKind;
  count: number;
  /** Fraction as text via fractionText, e.g. "1/8"; empty for the deceased. */
  fractionText: string;
  /** Percent of the estate, e.g. "12.5%"; empty for the deceased. */
  percentText: string;
  /** RM amount for the whole group. */
  amount: number;
  /** RM amount per individual in the group. */
  amountEach: number;
  isDeceased?: boolean;
}

export interface PetaTier {
  id: TierId;
  labelBm: string;
  labelEn: string;
  nodes: PetaNode[];
}

/** The si-mati node's key — never a real heir. */
export const DECEASED_KEY = "__deceased";

/**
 * Heir-key → icon kind, the single source of truth shared by every view that puts
 * a face on a share (Peta Waris, the explanation cards). Import via {@link heirIcon}
 * so the fallback stays consistent everywhere. Maternal siblings are drawn neutral
 * because the group spans both sexes.
 */
export const HEIR_ICON: Record<string, HeirIconKind> = {
  husband: "male",
  wife: "female",
  son: "male",
  daughter: "female",
  father: "male",
  mother: "female",
  grandfather: "male",
  grandmother: "female",
  grandson: "male",
  granddaughter: "female",
  fullBrother: "male",
  fullSister: "female",
  paternalBrother: "male",
  paternalSister: "female",
  maternalSibling: "neutral",
  baitulmal: "institution",
};

/** The icon kind for a heir key, with a neutral fallback for any unmapped key. */
export const heirIcon = (key: string): HeirIconKind => HEIR_ICON[key] ?? "neutral";

const TIER_LABELS: Record<TierId, { bm: string; en: string }> = {
  "datuk-nenek": { bm: "Datuk & Nenek", en: "Grandparents" },
  ibubapa: { bm: "Ibu Bapa", en: "Parents" },
  "simati-pasangan": { bm: "Si Mati & Pasangan", en: "The Deceased & Spouse" },
  anak: { bm: "Anak", en: "Children" },
  cucu: { bm: "Cucu", en: "Grandchildren" },
  "adik-beradik": { bm: "Adik-beradik", en: "Siblings" },
  baitulmal: { bm: "Baitulmal", en: "Public Treasury" },
};

/** Fixed top-to-bottom order the tiers are laid out in. */
const TIER_ORDER: TierId[] = [
  "datuk-nenek",
  "ibubapa",
  "simati-pasangan",
  "anak",
  "cucu",
  "adik-beradik",
  "baitulmal",
];

/**
 * Which tier a share key belongs to. Unknown keys fall back to "adik-beradik"
 * so a future heir type still renders somewhere sensible rather than vanishing.
 */
function tierForKey(key: string): TierId {
  switch (key) {
    case "grandfather":
    case "grandmother":
      return "datuk-nenek";
    case "father":
    case "mother":
      return "ibubapa";
    case "husband":
    case "wife":
      return "simati-pasangan";
    case "son":
    case "daughter":
      return "anak";
    case "grandson":
    case "granddaughter":
      return "cucu";
    case "fullBrother":
    case "fullSister":
    case "paternalBrother":
    case "paternalSister":
    case "maternalSibling":
      return "adik-beradik";
    case "baitulmal":
      return "baitulmal";
    default:
      return "adik-beradik";
  }
}

/** Percent of the estate as "12.5%" / "16.7%" / "50%" (1 dp, trailing .0 trimmed). */
function percentText(share: Share, estate: number): string {
  // The engine stores a genuine ratio in [0,1] for every heir except baitulmal,
  // whose `ratio` field holds an RM amount — so derive from amount/estate, which
  // is correct for all shares whenever the estate is non-zero.
  const frac = estate > 0 ? share.amount / estate : share.ratio;
  const pct = Math.round(frac * 1000) / 10; // 1 decimal place
  const text = Number.isInteger(pct) ? String(pct) : pct.toFixed(1);
  return `${text}%`;
}

function heirNode(share: Share, estate: number): PetaNode {
  return {
    key: share.key,
    labelBm: heirLabel(share.key, "bm"),
    labelEn: heirLabel(share.key, "en"),
    icon: heirIcon(share.key),
    count: share.count,
    fractionText: fractionText(share),
    percentText: percentText(share, estate),
    amount: share.amount,
    amountEach: share.amountEach,
  };
}

function deceasedNode(input: FaraidInput): PetaNode {
  const male = input.deceasedGender === "male";
  return {
    key: DECEASED_KEY,
    labelBm: male ? "Si Mati (lelaki)" : "Si Mati (perempuan)",
    labelEn: male ? "The Deceased (male)" : "The Deceased (female)",
    // Unused for the deceased — the map renders a plain muted disc, not a glyph.
    icon: "neutral",
    count: 1,
    fractionText: "",
    percentText: "",
    amount: 0,
    amountEach: 0,
    isDeceased: true,
  };
}

/**
 * Group the engine's flat share list into ordered generational tiers. Empty
 * tiers are dropped, except "simati-pasangan" which always renders because the
 * deceased node anchors the whole map.
 */
export function sharesToTiers(
  input: FaraidInput,
  result: FaraidResult,
): PetaTier[] {
  const estate = result.estate;
  const byTier = new Map<TierId, PetaNode[]>();

  // The deceased always anchors the simati-pasangan tier, ahead of any spouse.
  byTier.set("simati-pasangan", [deceasedNode(input)]);

  for (const share of result.shares) {
    const tier = tierForKey(share.key);
    const nodes = byTier.get(tier) ?? [];
    nodes.push(heirNode(share, estate));
    byTier.set(tier, nodes);
  }

  const tiers: PetaTier[] = [];
  for (const id of TIER_ORDER) {
    const nodes = byTier.get(id);
    if (!nodes || nodes.length === 0) continue;
    tiers.push({ id, labelBm: TIER_LABELS[id].bm, labelEn: TIER_LABELS[id].en, nodes });
  }
  return tiers;
}
