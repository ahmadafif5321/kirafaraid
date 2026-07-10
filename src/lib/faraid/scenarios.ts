// KiraFaraid — Quick-start scenarios: common household shapes to prefill the wizard.
import type { HeirForm } from "./visibility";

/** Which monoline scenario glyph a preset card shows (see HeirAvatar). */
export type ScenarioIconKind = "family" | "couple" | "people" | "child" | "institution";

export interface Scenario {
  id: string;
  /** Legacy glyph, still consumed by the wizard's scenario banner. */
  /** Icon kind for the homepage preset badge. */
  icon: ScenarioIconKind;
  titleBm: string;
  titleEn: string;
  descBm: string;
  descEn: string;
  goodForBm: string;
  goodForEn: string;
  tags: string[];
  prefill: Partial<HeirForm>;
}

export const SCENARIOS: Scenario[] = [
  {
    id: "suami-meninggal",
    icon: "family",
    titleBm: "Suami meninggal: isteri + anak-anak",
    titleEn: "Husband passed away: wife + children",
    descBm: "Si mati seorang suami, meninggalkan seorang isteri serta anak lelaki dan perempuan.",
    descEn: "The deceased is a husband, survived by a wife and both a son and a daughter.",
    goodForBm: "Sesuai untuk keluarga biasa dengan suami sebagai si mati dan anak-anak masih hidup.",
    goodForEn: "Good for a typical family where the husband is deceased and the children survive.",
    tags: ["suami", "isteri", "anak"],
    prefill: {
      deceasedGender: "male",
      hasSpouse: true,
      wivesCount: 1,
      sons: 1,
      daughters: 1,
    },
  },
  {
    id: "isteri-meninggal",
    icon: "family",
    titleBm: "Isteri meninggal: suami + anak-anak",
    titleEn: "Wife passed away: husband + children",
    descBm: "Si mati seorang isteri, meninggalkan seorang suami serta anak lelaki dan perempuan.",
    descEn: "The deceased is a wife, survived by a husband and both a son and a daughter.",
    goodForBm: "Sesuai untuk keluarga biasa dengan isteri sebagai si mati dan anak-anak masih hidup.",
    goodForEn: "Good for a typical family where the wife is deceased and the children survive.",
    tags: ["isteri", "suami", "anak"],
    prefill: {
      deceasedGender: "female",
      hasSpouse: true,
      sons: 1,
      daughters: 1,
    },
  },
  {
    id: "tiada-anak-ibu-bapa",
    icon: "couple",
    titleBm: "Tiada anak: pasangan + ibu bapa",
    titleEn: "No children: spouse + parents",
    descBm: "Si mati tiada anak, meninggalkan pasangan serta ibu dan bapa yang masih hidup.",
    descEn: "The deceased has no children, survived by a spouse and both parents.",
    goodForBm: "Sesuai untuk pasangan tanpa anak, dengan ibu bapa si mati masih hidup.",
    goodForEn: "Good for a childless couple where the deceased's parents are still living.",
    tags: ["pasangan", "ibu", "bapa", "tiada anak"],
    prefill: {
      deceasedGender: "male",
      hasSpouse: true,
      father: true,
      mother: true,
    },
  },
  {
    id: "tiada-anak-adik-beradik",
    icon: "people",
    titleBm: "Tiada anak: pasangan + adik-beradik",
    titleEn: "No children: spouse + siblings",
    descBm: "Si mati tiada anak dan bapa, meninggalkan pasangan, ibu, serta adik-beradik seibu sebapa.",
    descEn: "The deceased has no children or father, survived by a spouse, mother, and full siblings.",
    goodForBm: "Sesuai apabila bapa si mati telah tiada tetapi ibu dan adik-beradik masih ada.",
    goodForEn: "Good when the deceased's father has passed but the mother and siblings survive.",
    tags: ["pasangan", "adik-beradik", "tiada anak"],
    prefill: {
      deceasedGender: "male",
      hasSpouse: true,
      mother: true,
      fullBrothers: 1,
      fullSisters: 1,
    },
  },
  {
    id: "anak-perempuan-sahaja",
    icon: "child",
    titleBm: "Hanya anak perempuan",
    titleEn: "Daughters only",
    descBm: "Si mati meninggalkan pasangan, ibu, dan hanya anak-anak perempuan (tiada anak lelaki).",
    descEn: "The deceased is survived by a spouse, mother, and only daughters (no sons).",
    goodForBm: "Sesuai untuk keluarga tanpa anak lelaki, bagi memahami bahagian anak perempuan dan asabah.",
    goodForEn: "Good for a family with no sons, to understand daughters' shares and residuary heirs.",
    tags: ["anak perempuan", "pasangan", "tiada anak lelaki"],
    prefill: {
      deceasedGender: "male",
      hasSpouse: true,
      wivesCount: 1,
      daughters: 2,
      father: false,
      mother: true,
    },
  },
  {
    id: "kemungkinan-baitulmal",
    icon: "institution",
    titleBm: "Tiada waris dekat / kemungkinan Baitulmal",
    titleEn: "No close heirs / possible Baitulmal",
    descBm: "Si mati tiada pasangan, anak, ibu bapa, datuk nenek, atau adik-beradik yang layak.",
    descEn: "The deceased has no spouse, children, parents, grandparents, or eligible siblings.",
    goodForBm: "Sesuai untuk semakan awal apabila tiada waris dekat dikenal pasti — harta mungkin ke Baitulmal.",
    goodForEn: "Good for an early check when no close heirs are identified — the estate may go to Baitulmal.",
    tags: ["baitulmal", "tiada waris"],
    prefill: {
      deceasedGender: "male",
      hasSpouse: false,
      wivesCount: 1,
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
    },
  },
];

/** Pure merge: applies a scenario's prefill over a base form without mutating it. */
export function applyScenario(base: HeirForm, s: Scenario): HeirForm {
  return { ...base, ...s.prefill };
}
