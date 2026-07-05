// KiraFaraid — human-readable reasoning trace (BM + EN).
//
// This module NEVER calculates anything. The engine (calculateFaraid) is the single
// source of truth: every statement below is derived purely from the `input` the user
// entered and the `result` the engine returned. We only narrate the numbers the engine
// already produced — we never recompute a share, invent an amount, or contradict it.

import type { FaraidInput, FaraidResult, Share, ShareReason } from "./types";
import { heirLabel, fractionText, explainShare } from "./explain";

export type TraceKind = "context" | "fardh" | "asabah" | "awl" | "radd" | "baitulmal";

export interface TraceStep {
  id: string;
  kind: TraceKind;
  titleBm: string;
  titleEn: string;
  bodyBm: string;
  bodyEn: string;
}

const estateFormatter = new Intl.NumberFormat("ms-MY", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const formatEstate = (amount: number): string => `RM ${estateFormatter.format(amount)}`;

// Residuary keys, split by the 2:1 male:female weighting the engine applies.
const MALE_RESIDUARY = new Set([
  "son",
  "grandson",
  "father",
  "grandfather",
  "fullBrother",
  "paternalBrother",
]);
const FEMALE_RESIDUARY = new Set([
  "daughter",
  "granddaughter",
  "fullSister",
  "paternalSister",
]);

// Reasons whose residuary groups are split 2:1 between males and females.
const MIXED_2_1_REASONS = new Set<ShareReason>([
  "daughters-asabah-with-sons",
  "granddaughters",
  "siblings-asabah",
]);

/**
 * Build an ordered, plain-language explanation of why the estate was split the way it
 * was. Steps are only emitted when the engine's own output supports them — nothing is
 * asserted that cannot be read directly off `input` + `result`.
 */
export function reasoningTrace(input: FaraidInput, result: FaraidResult): TraceStep[] {
  const steps: TraceStep[] = [];

  steps.push(contextStep(input, result));

  // 2. Fixed (fardh) shares — one step per heir taking a Quranic portion.
  for (const share of result.shares) {
    if (!share.basis.includes("fardh")) continue;
    steps.push(fardhStep(share));
  }

  // 3. Residuary (asabah) heirs — a single combined step.
  const asabahShares = result.shares.filter(
    (s) => s.basis === "asabah" || s.basis === "fardh+asabah",
  );
  if (asabahShares.length > 0) {
    steps.push(asabahStep(asabahShares));
  }

  // 4. 'Awl — fixed shares over-subscribed the estate and were scaled down.
  if (result.awlApplied) {
    steps.push(awlStep(result));
  }

  // 5. Radd — surplus returned to fixed-share heirs (spouse excluded).
  if (result.raddApplied) {
    steps.push(raddStep());
  }

  // 6. Baitulmal — no eligible heir takes the remainder.
  if (result.shares.some((s) => s.key === "baitulmal")) {
    steps.push(baitulmalStep());
  }

  return steps;
}

// --- context --------------------------------------------------------------

function contextStep(input: FaraidInput, result: FaraidResult): TraceStep {
  const deceasedBm = input.deceasedGender === "male" ? "lelaki" : "perempuan";
  const deceasedEn = input.deceasedGender === "male" ? "a man" : "a woman";
  const estate = formatEstate(result.estate);

  const heirsBm = listHeirs(input, "bm");
  const heirsEn = listHeirs(input, "en");

  const heirsSentenceBm = heirsBm.length
    ? `Waris yang dimasukkan: ${joinList(heirsBm, "bm")}.`
    : "Tiada waris dimasukkan.";
  const heirsSentenceEn = heirsEn.length
    ? `Heirs entered: ${joinList(heirsEn, "en")}.`
    : "No heirs were entered.";

  const disclaimerBm =
    "Kiraan ini adalah panduan; sila sahkan dengan pihak berautoriti untuk kes sebenar.";
  const disclaimerEn =
    "This calculation is a guide; please confirm with the relevant authority for an actual case.";

  return {
    id: "context",
    kind: "context",
    titleBm: "Latar belakang kes",
    titleEn: "Case background",
    bodyBm: `Si mati ialah seorang ${deceasedBm}. Harta bersih yang boleh dibahagikan ialah ${estate}. ${heirsSentenceBm} ${disclaimerBm}`,
    bodyEn: `The deceased was ${deceasedEn}. The net distributable estate is ${estate}. ${heirsSentenceEn} ${disclaimerEn}`,
  };
}

/** List every heir the user actually entered, with counts, in a stable order. */
function listHeirs(input: FaraidInput, lang: "bm" | "en"): string[] {
  const out: string[] = [];
  const push = (count: number, key: string) => {
    if (count > 0) out.push(`${count} ${heirLabel(key, lang).toLowerCase()}`);
  };
  const pushBool = (present: boolean, bm: string, en: string) => {
    if (present) out.push(lang === "bm" ? bm : en);
  };

  if (input.hasSpouse) {
    if (input.deceasedGender === "female") {
      pushBool(true, "suami", "husband");
    } else {
      push(Math.max(1, input.wivesCount ?? 1), "wife");
    }
  }
  push(input.sons, "son");
  push(input.daughters, "daughter");
  push(input.grandsons, "grandson");
  push(input.granddaughters, "granddaughter");
  pushBool(!!input.father, "bapa", "father");
  pushBool(!!input.mother, "ibu", "mother");
  pushBool(!!input.paternalGrandfather, "datuk sebelah bapa", "paternal grandfather");
  pushBool(!!input.paternalGrandmother, "nenek sebelah bapa", "paternal grandmother");
  pushBool(!!input.maternalGrandmother, "nenek sebelah ibu", "maternal grandmother");
  push(input.fullBrothers, "fullBrother");
  push(input.fullSisters, "fullSister");
  push(input.paternalBrothers, "paternalBrother");
  push(input.paternalSisters, "paternalSister");
  push(input.maternalSiblings, "maternalSibling");

  return out;
}

function joinList(items: string[], lang: "bm" | "en"): string {
  if (items.length <= 1) return items.join("");
  const conj = lang === "bm" ? " dan " : " and ";
  return items.slice(0, -1).join(", ") + conj + items[items.length - 1];
}

// --- fardh -----------------------------------------------------------------

function fardhStep(share: Share): TraceStep {
  const bm = heirLabel(share.key, "bm");
  const en = heirLabel(share.key, "en");
  const fr = fractionText(share);
  const body = fardhBody(share);

  return {
    id: `fardh-${share.key}`,
    kind: "fardh",
    titleBm: `${bm} — ${fr}`,
    titleEn: `${en} — ${fr}`,
    bodyBm: body.bm,
    bodyEn: body.en,
  };
}

function fardhBody(share: Share): { bm: string; en: string } {
  const bmLabel = heirLabel(share.key, "bm");
  const enLabel = heirLabel(share.key, "en");

  switch (share.reason) {
    case "spouse-with-descendant":
      if (share.key === "husband") {
        return {
          bm: "Suami menerima 1/4 kerana si mati meninggalkan keturunan (anak atau cucu). Jika tiada keturunan, bahagian suami ialah 1/2.",
          en: "The husband takes 1/4 because the deceased left descendants (children or grandchildren). Without descendants his share would be 1/2.",
        };
      }
      return {
        bm: "Isteri menerima 1/8 kerana si mati meninggalkan keturunan (anak atau cucu). Jika tiada keturunan, bahagian isteri ialah 1/4. Jika lebih daripada seorang isteri, bahagian ini dikongsi sama rata.",
        en: "The wife takes 1/8 because the deceased left descendants (children or grandchildren). Without descendants the share would be 1/4. Where there is more than one wife, this portion is shared equally.",
      };
    case "spouse-no-descendant":
      if (share.key === "husband") {
        return {
          bm: "Suami menerima 1/2 kerana si mati tiada keturunan. Jika ada anak atau cucu, bahagian suami turun kepada 1/4.",
          en: "The husband takes 1/2 because the deceased left no descendants. With children or grandchildren his share would drop to 1/4.",
        };
      }
      return {
        bm: "Isteri menerima 1/4 kerana si mati tiada keturunan. Jika ada anak atau cucu, bahagian isteri turun kepada 1/8. Jika lebih daripada seorang isteri, bahagian ini dikongsi sama rata.",
        en: "The wife takes 1/4 because the deceased left no descendants. With children or grandchildren the share would drop to 1/8. Where there is more than one wife, this portion is shared equally.",
      };
    case "father-fardh-with-male-descendant":
      return {
        bm: "Bapa menerima 1/6 tetap kerana ada keturunan lelaki (anak atau cucu lelaki) yang mengambil baki harta.",
        en: "The father takes a fixed 1/6 because a male descendant (a son or grandson) takes the residue.",
      };
    case "father-fardh-plus-residue":
      return {
        bm: "Bapa menerima 1/6 tetap, dan turut mengambil baki harta yang tinggal kerana keturunan si mati hanya perempuan.",
        en: "The father takes a fixed 1/6 and also takes whatever residue remains, since the descendants are only female.",
      };
    case "mother-sixth":
      return {
        bm: "Ibu menerima 1/6 kerana si mati mempunyai keturunan, atau mempunyai dua orang atau lebih adik-beradik.",
        en: "The mother takes 1/6 because the deceased has descendants, or has two or more siblings.",
      };
    case "mother-third":
      return {
        bm: "Ibu menerima 1/3 kerana si mati tiada keturunan dan kurang daripada dua orang adik-beradik.",
        en: "The mother takes 1/3 because the deceased has no descendants and fewer than two siblings.",
      };
    case "mother-third-of-remainder":
      return {
        bm: "Ibu menerima 1/3 daripada baki harta selepas bahagian pasangan diambil (kes Umariyyatayn). Ini menjaga kadar 2:1 antara bapa dan ibu daripada baki tersebut.",
        en: "The mother takes 1/3 of the remainder after the spouse's share is set aside (the Umariyyatayn case), preserving the 2:1 ratio between father and mother out of that remainder.",
      };
    case "grandmother-sixth":
      return {
        bm: "Nenek menerima 1/6 kerana ibu si mati telah tiada. Jika kedua-dua nenek layak, mereka berkongsi 1/6 itu sama rata.",
        en: "The grandmother takes 1/6 in the absence of the mother. Where both grandmothers qualify, they share that 1/6 equally.",
      };
    case "single-daughter-half":
      return {
        bm: `${bmLabel} menerima 1/2 kerana seorang sahaja dan tiada ${share.key === "granddaughter" ? "cucu lelaki" : "anak lelaki"} bersamanya.`,
        en: `The ${enLabel.toLowerCase()} takes 1/2 as the only one, with no ${share.key === "granddaughter" ? "grandson" : "son"} alongside.`,
      };
    case "daughters-two-thirds":
      return {
        bm: `Dua orang atau lebih ${bmLabel.toLowerCase()} berkongsi 2/3 sama rata kerana tiada ${share.key === "granddaughter" ? "cucu lelaki" : "anak lelaki"} bersama mereka.`,
        en: `Two or more ${enLabel.toLowerCase()}s share 2/3 equally, with no ${share.key === "granddaughter" ? "grandson" : "son"} among them.`,
      };
    case "granddaughter-sixth-complement":
      return {
        bm: `${bmLabel} menerima 1/6 sebagai pelengkap kepada 2/3 bersama seorang anak perempuan.`,
        en: `The ${enLabel.toLowerCase()} takes 1/6 to complete the two-thirds alongside one daughter.`,
      };
    case "sisters-fardh":
      return {
        bm: `${bmLabel} menerima bahagian tetap kerana tiada keturunan, bapa, atau saudara lelaki yang menjadikannya asabah.`,
        en: `The ${enLabel.toLowerCase()} takes a fixed share, with no descendants, father, or brother to make her residuary.`,
      };
    case "maternal-siblings":
      return {
        bm: "Saudara seibu berkongsi sama rata: seorang menerima 1/6, dua orang atau lebih berkongsi 1/3 tanpa mengira jantina.",
        en: "Maternal siblings share equally: one takes 1/6, two or more share 1/3 regardless of gender.",
      };
    case "grandfather-as-father":
      return {
        bm: "Datuk menggantikan tempat bapa yang telah tiada dan menerima 1/6 tetap kerana ada keturunan lelaki yang mengambil baki.",
        en: "The grandfather stands in for the absent father and takes a fixed 1/6 because a male descendant takes the residue.",
      };
    default:
      // Any remaining reason (e.g. akdariyya, grandfather-muqasamah) — fall back to the
      // engine's own vetted explanation rather than inventing new prose.
      return { bm: explainShare(share, "bm"), en: explainShare(share, "en") };
  }
}

// --- asabah ----------------------------------------------------------------

function asabahStep(asabahShares: Share[]): TraceStep {
  const namesBm = joinList(
    asabahShares.map((s) => heirLabel(s.key, "bm").toLowerCase()),
    "bm",
  );
  const namesEn = joinList(
    asabahShares.map((s) => heirLabel(s.key, "en").toLowerCase()),
    "en",
  );

  const hasMale = asabahShares.some((s) => MALE_RESIDUARY.has(s.key));
  const hasFemale = asabahShares.some((s) => FEMALE_RESIDUARY.has(s.key));
  const isMixed2to1 =
    hasMale && hasFemale && asabahShares.some((s) => MIXED_2_1_REASONS.has(s.reason));

  const ratioBm = isMixed2to1
    ? " Baki dibahagi mengikut kadar 2:1, iaitu setiap lelaki menerima dua bahagian berbanding satu bahagian bagi setiap perempuan."
    : "";
  const ratioEn = isMixed2to1
    ? " The residue is split 2:1 — each male takes twice the portion of each female."
    : "";

  return {
    id: "asabah",
    kind: "asabah",
    titleBm: "Baki harta (asabah)",
    titleEn: "Residue (asabah)",
    bodyBm: `Selepas bahagian tetap diagihkan, baki harta diberikan kepada waris asabah: ${namesBm}.${ratioBm}`,
    bodyEn: `After the fixed shares are distributed, the residue goes to the residuary heirs: ${namesEn}.${ratioEn}`,
  };
}

// --- awl / radd / baitulmal ------------------------------------------------

function awlStep(result: FaraidResult): TraceStep {
  return {
    id: "awl",
    kind: "awl",
    titleBm: "'Awl — bahagian melebihi harta",
    titleEn: "'Awl — shares exceed the estate",
    bodyBm: `Jumlah bahagian tetap melebihi keseluruhan harta, maka penyebut dinaikkan kepada ${result.baseDenominator} dan setiap bahagian dikecilkan secara berkadar supaya jumlahnya kembali genap.`,
    bodyEn: `The fixed shares add up to more than the whole estate, so the denominator is raised to ${result.baseDenominator} and every share is scaled down proportionally until the total fits.`,
  };
}

function raddStep(): TraceStep {
  return {
    id: "radd",
    kind: "radd",
    titleBm: "Radd — lebihan dikembalikan",
    titleEn: "Radd — surplus returned",
    bodyBm: "Terdapat lebihan harta selepas bahagian tetap dan tiada waris asabah, maka lebihan itu dikembalikan kepada waris bahagian tetap (kecuali pasangan) mengikut kadar bahagian masing-masing.",
    bodyEn: "A surplus remained after the fixed shares with no residuary heir, so it is returned to the fixed-share heirs (except the spouse) in proportion to each one's share.",
  };
}

function baitulmalStep(): TraceStep {
  return {
    id: "baitulmal",
    kind: "baitulmal",
    titleBm: "Baitulmal",
    titleEn: "Baitulmal (public treasury)",
    bodyBm: "Baki harta diserahkan kepada Baitulmal kerana tiada waris lain yang layak menerimanya.",
    bodyEn: "The remaining estate goes to Baitulmal, as no other eligible heir remains to receive it.",
  };
}
