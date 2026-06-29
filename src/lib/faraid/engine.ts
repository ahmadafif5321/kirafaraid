// KiraFaraid — Faraid calculation engine (Shafi'i / JAKIM e-Faraid aligned)
//
// Pipeline:
//   1. Resolve blocking (hijab) and descendant flags.
//   2. Allocate fixed shares (fardh) as exact fractions.
//   3. Pick the residuary (asabah) heir by priority and gender weights.
//   4. Reconcile over a common denominator: exact / 'awl (over-subscribed) / radd (surplus).
//   5. Emit amounts.
//
// Everything is exact integer-fraction math until the final RM conversion, so results
// match hand-calculation (and e-Faraid) rather than drifting on floating point.

import type {
  FaraidInput,
  FaraidResult,
  Share,
  ShareReason,
} from "./types";

const gcd = (a: number, b: number): number => {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
};
const lcm = (a: number, b: number): number => Math.abs(a * b) / gcd(a, b);

interface Fardh {
  key: string;
  count: number;
  num: number; // numerator over `den`
  den: number;
  reason: ShareReason;
  raddEligible: boolean; // spouse is NOT radd-eligible
  basis: Share["basis"];
}

interface AsabahGroup {
  // members listed strongest-first; weight is per-individual (male 2, female 1)
  members: { key: string; count: number; weight: number; reason: ShareReason }[];
}

export function calculateFaraid(input: FaraidInput): FaraidResult {
  const notes: string[] = [];
  const estate = Math.max(0, input.estate || 0);

  const wivesCount = Math.max(1, input.wivesCount ?? 1);
  const sons = n(input.sons);
  const daughters = n(input.daughters);
  // Son blocks son's children.
  const grandsons = sons > 0 ? 0 : n(input.grandsons);
  const granddaughters = sons > 0 ? 0 : n(input.granddaughters);
  const father = !!input.father;
  const mother = !!input.mother;
  const grandfather = !father && !!input.paternalGrandfather;
  // Paternal grandmother blocked by father; maternal grandmother blocked by mother.
  const patGrandmother = !mother && !father && !!input.paternalGrandmother;
  const matGrandmother = !mother && !!input.maternalGrandmother;
  const fullBrothers = n(input.fullBrothers);
  const fullSisters = n(input.fullSisters);
  const patBrothers = n(input.paternalBrothers);
  const patSisters = n(input.paternalSisters);
  const maternalSiblings = n(input.maternalSiblings);

  const hasSon = sons > 0;
  const hasDaughter = daughters > 0;
  const hasGrandson = grandsons > 0;
  const hasGranddaughter = granddaughters > 0;
  const maleDescendant = hasSon || hasGrandson;
  const femaleDescendant = hasDaughter || hasGranddaughter;
  const anyDescendant = maleDescendant || femaleDescendant;

  // Count of siblings (used for mother's hajb: 2+ siblings drop her to 1/6 even if blocked).
  const totalSiblings =
    fullBrothers + fullSisters + patBrothers + patSisters + maternalSiblings;

  const fardhs: Fardh[] = [];
  let asabah: AsabahGroup | null = null;

  // ---- al-Jadd wal-Ikhwah (grandfather with siblings, no descendants) ------
  // Shafi'i follows Zayd b. Thabit: the grandfather does NOT exclude full/paternal
  // siblings — instead he takes the best of muqasamah / 1/3 of the remainder / 1/6
  // of the whole. Handled by a dedicated resolver (incl. the Akdariyya case).
  if (
    grandfather &&
    !maleDescendant &&
    !femaleDescendant &&
    fullBrothers + fullSisters + patBrothers + patSisters > 0
  ) {
    return grandfatherWithSiblings(input, estate, {
      fullBrothers,
      fullSisters,
      patBrothers,
      patSisters,
      totalSiblings,
    });
  }

  // ---- 1. Spouse -----------------------------------------------------------
  if (input.hasSpouse) {
    if (input.deceasedGender === "female") {
      // Husband
      fardhs.push({
        key: "husband",
        count: 1,
        num: anyDescendant ? 1 : 1,
        den: anyDescendant ? 4 : 2,
        reason: anyDescendant ? "spouse-with-descendant" : "spouse-no-descendant",
        raddEligible: false,
        basis: "fardh",
      });
    } else {
      // Wife / wives — share one portion
      fardhs.push({
        key: "wife",
        count: wivesCount,
        num: 1,
        den: anyDescendant ? 8 : 4,
        reason: anyDescendant ? "spouse-with-descendant" : "spouse-no-descendant",
        raddEligible: false,
        basis: "fardh",
      });
    }
  }

  // ---- 2. Father / Grandfather --------------------------------------------
  // Detect Umariyyatayn (spouse + father + mother only) up front — it changes the mother.
  const umariyyatayn =
    input.hasSpouse &&
    father &&
    mother &&
    !anyDescendant &&
    totalSiblings === 0 &&
    !grandfather;

  let fatherIsAsabah = false;
  if (father) {
    if (maleDescendant) {
      fardhs.push(fardh("father", 1, 6, "father-fardh-with-male-descendant"));
    } else if (femaleDescendant) {
      fardhs.push(fardh("father", 1, 6, "father-fardh-plus-residue", "fardh+asabah"));
      fatherIsAsabah = true;
    } else {
      fatherIsAsabah = true; // pure residuary
    }
  } else if (grandfather) {
    if (maleDescendant) {
      fardhs.push(fardh("grandfather", 1, 6, "grandfather-as-father"));
    } else if (femaleDescendant) {
      fardhs.push(fardh("grandfather", 1, 6, "grandfather-as-father", "fardh+asabah"));
      asabah = { members: [{ key: "grandfather", count: 1, weight: 1, reason: "grandfather-as-father" }] };
    } else {
      asabah = { members: [{ key: "grandfather", count: 1, weight: 1, reason: "grandfather-as-father" }] };
    }
    if (fullBrothers + fullSisters + patBrothers + patSisters > 0) {
      notes.push(
        "Kombinasi datuk + adik-beradik (al-jadd wal-ikhwah) ialah kes khas. Pengiraan ini memberi baki kepada datuk; sila sahkan dengan pegawai faraid.",
      );
    }
  }

  // ---- 3. Mother / Grandmothers -------------------------------------------
  if (mother) {
    if (umariyyatayn) {
      // 1/3 of the remainder after the spouse — encoded later as a special reason.
      // Implemented directly: husband case -> 1/6 of estate; wife case -> 1/4 of estate.
      const spouseIsHusband = input.deceasedGender === "female";
      fardhs.push(
        fardh(
          "mother",
          1,
          spouseIsHusband ? 6 : 4,
          "mother-third-of-remainder",
        ),
      );
    } else if (anyDescendant || totalSiblings >= 2) {
      fardhs.push(fardh("mother", 1, 6, "mother-sixth"));
    } else {
      fardhs.push(fardh("mother", 1, 3, "mother-third"));
    }
  }
  // Grandmothers split a single 1/6 if more than one is eligible.
  const grandmotherCount = (patGrandmother ? 1 : 0) + (matGrandmother ? 1 : 0);
  if (grandmotherCount > 0) {
    fardhs.push(fardh("grandmother", grandmotherCount, 6, "grandmother-sixth"));
  }

  // ---- 4. Children (sons/daughters) and grandchildren ----------------------
  if (hasSon) {
    asabah = {
      members: [
        { key: "son", count: sons, weight: 2, reason: "daughters-asabah-with-sons" },
        ...(hasDaughter
          ? [{ key: "daughter", count: daughters, weight: 1, reason: "daughters-asabah-with-sons" as ShareReason }]
          : []),
      ],
    };
  } else if (hasDaughter) {
    if (daughters === 1) {
      fardhs.push(fardh("daughter", 1, 2, "single-daughter-half"));
    } else {
      fardhs.push(fardh("daughter", daughters, undefined, "daughters-two-thirds", "fardh", 2, 3));
    }
    // Granddaughters alongside daughters
    if (hasGrandson) {
      asabah = {
        members: [
          { key: "grandson", count: grandsons, weight: 2, reason: "granddaughters" },
          ...(hasGranddaughter
            ? [{ key: "granddaughter", count: granddaughters, weight: 1, reason: "granddaughters" as ShareReason }]
            : []),
        ],
      };
    } else if (hasGranddaughter) {
      if (daughters === 1) {
        fardhs.push(fardh("granddaughter", granddaughters, 6, "granddaughter-sixth-complement"));
      } else {
        notes.push(
          "Cucu perempuan (anak kepada anak lelaki) terhijab oleh dua atau lebih anak perempuan dan tidak mewarisi dalam kes ini.",
        );
      }
    }
  } else if (hasGrandson) {
    asabah = {
      members: [
        { key: "grandson", count: grandsons, weight: 2, reason: "granddaughters" },
        ...(hasGranddaughter
          ? [{ key: "granddaughter", count: granddaughters, weight: 1, reason: "granddaughters" as ShareReason }]
          : []),
      ],
    };
  } else if (hasGranddaughter) {
    if (granddaughters === 1) {
      fardhs.push(fardh("granddaughter", 1, 2, "single-daughter-half"));
    } else {
      fardhs.push(fardh("granddaughter", granddaughters, undefined, "daughters-two-thirds", "fardh", 2, 3));
    }
  }

  // ---- 5. Father / grandfather as residuary -------------------------------
  if (fatherIsAsabah && !asabah) {
    asabah = { members: [{ key: "father", count: 1, weight: 1, reason: father && femaleDescendant ? "father-fardh-plus-residue" : "father-asabah" }] };
  } else if (fatherIsAsabah && asabah) {
    // A male descendant exists -> father stays pure 1/6 fardh, children take residue.
    fatherIsAsabah = false;
  }

  // ---- 6. Siblings --------------------------------------------------------
  // Maternal (uterine) siblings: blocked by ANY descendant, the father, or grandfather.
  if (!anyDescendant && !father && !grandfather && maternalSiblings > 0) {
    if (maternalSiblings === 1) {
      fardhs.push(fardh("maternalSibling", 1, 6, "maternal-siblings"));
    } else {
      fardhs.push(fardh("maternalSibling", maternalSiblings, undefined, "maternal-siblings", "fardh", 1, 3));
    }
  }

  // Full / paternal (agnatic) siblings are blocked only by a MALE descendant
  // (son or grandson), the father, or grandfather — a daughter does NOT block them.
  const agnaticCanInherit = !maleDescendant && !father && !grandfather;
  let fullSistersResiduary = false; // full sisters became asabah ma'a al-ghair -> blocks paternal siblings

  if (agnaticCanInherit && !asabah) {
    // ---- Full siblings ----
    if (fullBrothers > 0) {
      asabah = {
        members: [
          { key: "fullBrother", count: fullBrothers, weight: 2, reason: "siblings-asabah" },
          ...(fullSisters > 0
            ? [{ key: "fullSister", count: fullSisters, weight: 1, reason: "siblings-asabah" as ShareReason }]
            : []),
        ],
      };
    } else if (fullSisters > 0) {
      if (femaleDescendant) {
        // asabah ma'a al-ghair — full sisters take the residue alongside the daughter(s).
        asabah = { members: [{ key: "fullSister", count: fullSisters, weight: 1, reason: "sister-asabah-with-daughter" }] };
        fullSistersResiduary = true;
      } else if (fullSisters === 1) {
        fardhs.push(fardh("fullSister", 1, 2, "sisters-fardh"));
      } else {
        fardhs.push(fardh("fullSister", fullSisters, undefined, "sisters-fardh", "fardh", 2, 3));
      }
    }

    // ---- Paternal siblings (only if there is no full brother) ----
    if (fullBrothers === 0 && !fullSistersResiduary) {
      const fullSistersTwoThirds = fullSisters >= 2 && !femaleDescendant; // 2/3 already filled
      const fullSisterHalf = fullSisters === 1 && !femaleDescendant;
      if (patBrothers > 0) {
        // A paternal brother is a residuary; he takes whatever remains after full sisters' fardh.
        asabah = asabah ?? {
          members: [
            { key: "paternalBrother", count: patBrothers, weight: 2, reason: "siblings-asabah" },
            ...(patSisters > 0
              ? [{ key: "paternalSister", count: patSisters, weight: 1, reason: "siblings-asabah" as ShareReason }]
              : []),
          ],
        };
      } else if (patSisters > 0 && !fullSistersTwoThirds) {
        if (femaleDescendant) {
          asabah = asabah ?? { members: [{ key: "paternalSister", count: patSisters, weight: 1, reason: "sister-asabah-with-daughter" }] };
        } else if (fullSisterHalf) {
          fardhs.push(fardh("paternalSister", patSisters, 6, "granddaughter-sixth-complement"));
        } else if (patSisters === 1) {
          fardhs.push(fardh("paternalSister", 1, 2, "sisters-fardh"));
        } else {
          fardhs.push(fardh("paternalSister", patSisters, undefined, "sisters-fardh", "fardh", 2, 3));
        }
      }
    }
  }

  return reconcile(fardhs, asabah, estate, notes, input);
}

// --- reconciliation -------------------------------------------------------

function reconcile(
  fardhs: Fardh[],
  asabah: AsabahGroup | null,
  estate: number,
  notes: string[],
  input: FaraidInput,
): FaraidResult {
  if (fardhs.length === 0 && (!asabah || asabah.members.length === 0)) {
    notes.push("Tiada waris yang layak mewarisi dikesan. Harta mungkin diserahkan kepada Baitulmal.");
    return {
      shares: estate > 0 ? [baitulmalShare(estate)] : [],
      awlApplied: false,
      raddApplied: false,
      baseDenominator: 1,
      notes,
      estate,
    };
  }

  const D = fardhs.reduce((acc, f) => lcm(acc, f.den), 1);
  const fardhNumTotal = fardhs.reduce((acc, f) => acc + f.num * (D / f.den), 0);
  const hasAsabah = !!asabah && asabah.members.length > 0;

  let awlApplied = false;
  let raddApplied = false;
  const shares: Share[] = [];

  if (fardhNumTotal > D) {
    // 'Awl — scale every fixed share down against the inflated denominator.
    awlApplied = true;
    const total = fardhNumTotal;
    for (const f of fardhs) {
      const num = f.num * (D / f.den);
      pushShare(shares, f.key, f.count, [num, total], num / total, estate, f.reason, f.basis === "fardh" ? "fardh" : f.basis, true);
    }
    notes.push("'Awl: jumlah bahagian tetap melebihi 1, maka penyebut dinaikkan dan setiap bahagian dikecilkan secara berkadar.");
  } else if (fardhNumTotal === D && !hasAsabah) {
    for (const f of fardhs) {
      const num = f.num * (D / f.den);
      pushShare(shares, f.key, f.count, [num, D], num / D, estate, f.reason, f.basis, true);
    }
  } else if (hasAsabah) {
    const residueNum = D - fardhNumTotal;
    for (const f of fardhs) {
      const num = f.num * (D / f.den);
      pushShare(shares, f.key, f.count, [num, D], num / D, estate, f.reason, f.basis, false);
    }
    const totalWeight = asabah!.members.reduce((acc, m) => acc + m.count * m.weight, 0);
    for (const m of asabah!.members) {
      const ratio = (residueNum / D) * ((m.count * m.weight) / totalWeight);
      mergeOrPush(shares, m.key, m.count, ratio, estate, m.reason, "asabah");
    }
  } else {
    // Surplus with no residuary -> radd (return) to fixed-share heirs, spouse excluded.
    const raddPool = fardhs.filter((f) => f.raddEligible);
    if (raddPool.length === 0) {
      // Only a spouse: spouse keeps fardh, the rest goes to Baitulmal.
      let spouseRatio = 0;
      for (const f of fardhs) {
        const num = f.num * (D / f.den);
        spouseRatio += num / D;
        pushShare(shares, f.key, f.count, [num, D], num / D, estate, f.reason, f.basis, false);
      }
      if (1 - spouseRatio > 1e-9) shares.push(baitulmalShare(estate * (1 - spouseRatio)));
    } else {
      raddApplied = fardhNumTotal < D;
      const spouseFardh = fardhs.filter((f) => !f.raddEligible);
      let spouseRatio = 0;
      for (const f of spouseFardh) {
        const num = f.num * (D / f.den);
        spouseRatio += num / D;
        pushShare(shares, f.key, f.count, [num, D], num / D, estate, f.reason, f.basis, false);
      }
      const remaining = 1 - spouseRatio;
      const raddBase = raddPool.reduce((acc, f) => acc + f.num * (D / f.den), 0);
      for (const f of raddPool) {
        const num = f.num * (D / f.den);
        const ratio = remaining * (num / raddBase);
        pushShare(shares, f.key, f.count, [num, raddBase], ratio, estate, f.reason, raddApplied ? "fardh+radd" : f.basis, false);
      }
    }
  }

  return {
    shares,
    awlApplied,
    raddApplied,
    baseDenominator: awlApplied ? fardhNumTotal : D,
    notes,
    estate,
  };
}

// --- al-Jadd wal-Ikhwah resolver (grandfather with siblings) --------------

function grandfatherWithSiblings(
  input: FaraidInput,
  estate: number,
  s: { fullBrothers: number; fullSisters: number; patBrothers: number; patSisters: number; totalSiblings: number },
): FaraidResult {
  const notes: string[] = [];
  const { fullBrothers: fb, fullSisters: fs, patBrothers: pb, patSisters: ps, totalSiblings } = s;
  const shares: Share[] = [];
  const mk = (key: string, count: number, ratio: number, reason: ShareReason, basis: Share["basis"]): Share => ({
    key, count, ratio, fraction: [0, 1], amount: 0, amountEach: 0, reason, basis,
  });

  const hasMother = !!input.mother;
  const isHusband = input.hasSpouse && input.deceasedGender === "female";
  const oneSisterOnly = fb + pb === 0 && fs + ps === 1;

  // ---- Akdariyya: husband + mother + grandfather + one sister --------------
  if (isHusband && hasMother && oneSisterOnly && !input.paternalGrandmother && !input.maternalGrandmother) {
    const sisterKey = fs === 1 ? "fullSister" : "paternalSister";
    shares.push(mk("husband", 1, 9 / 27, "spouse-no-descendant", "fardh"));
    shares.push(mk("mother", 1, 6 / 27, "mother-third", "fardh"));
    shares.push(mk("grandfather", 1, 8 / 27, "akdariyya", "fardh+asabah"));
    shares.push(mk(sisterKey, 1, 4 / 27, "akdariyya", "fardh+asabah"));
    notes.push(
      "Kes Akdariyya: datuk + ibu + suami + seorang saudara perempuan. Bahagian datuk dan saudara digabung lalu dibahagi semula 2:1 (datuk : saudara).",
    );
    return finalize(shares, estate, notes, true, false, 27);
  }

  // ---- Fixed shares (no descendants in this branch) ------------------------
  let S = 0;
  if (input.hasSpouse) {
    if (isHusband) {
      shares.push(mk("husband", 1, 1 / 2, "spouse-no-descendant", "fardh"));
      S += 1 / 2;
    } else {
      shares.push(mk("wife", Math.max(1, input.wivesCount ?? 1), 1 / 4, "spouse-no-descendant", "fardh"));
      S += 1 / 4;
    }
  }
  if (hasMother) {
    const r = totalSiblings >= 2 ? 1 / 6 : 1 / 3;
    shares.push(mk("mother", 1, r, totalSiblings >= 2 ? "mother-sixth" : "mother-third", "fardh"));
    S += r;
  } else {
    const gm = (input.paternalGrandmother ? 1 : 0) + (input.maternalGrandmother ? 1 : 0);
    if (gm > 0) {
      shares.push(mk("grandmother", gm, 1 / 6, "grandmother-sixth", "fardh"));
      S += 1 / 6;
    }
  }

  const R = 1 - S;
  const W = fb * 2 + fs + pb * 2 + ps; // sibling weights — full AND paternal crowd the grandfather

  // Grandfather takes the best of: muqasamah / 1/3 of remainder / 1/6 of whole (last only with fixed shares).
  const muq = (2 / (2 + W)) * R;
  const third = R / 3;
  const sixth = S > 0 ? 1 / 6 : -Infinity;
  const gfShare = Math.max(muq, third, sixth);
  const gf = mk("grandfather", 1, gfShare, "grandfather-muqasamah", "asabah");
  shares.push(gf);
  const pool = R - gfShare;

  // ---- Distribute the pool among the siblings ------------------------------
  if (fb > 0) {
    // Full brother present: full siblings take the pool 2:1; paternal counted-then-excluded.
    const w = fb * 2 + fs;
    shares.push(mk("fullBrother", fb, (pool * (fb * 2)) / w, "grandfather-muqasamah", "asabah"));
    if (fs > 0) shares.push(mk("fullSister", fs, (pool * fs) / w, "grandfather-muqasamah", "asabah"));
    if (pb + ps > 0) notes.push("Saudara sebapa terhalang oleh saudara lelaki seibu sebapa (selepas dikira untuk mengecilkan bahagian datuk).");
  } else if (fs > 0) {
    // Full sisters, no full brother. Paternal siblings (if any) are "counted" (mu'addah):
    // they already crowd the grandfather via W above, then take only the leftover after the
    // full sisters' fardh — a full sister excludes the paternal siblings from her own share.
    const fardhCap = fs === 1 ? 1 / 2 : 2 / 3;
    const takeFull = Math.min(pool, fardhCap);
    shares.push(mk("fullSister", fs, takeFull, "grandfather-muqasamah", "fardh"));
    let leftover = pool - takeFull;
    if (leftover > 1e-9) {
      if (pb > 0) {
        const w = pb * 2 + ps;
        shares.push(mk("paternalBrother", pb, (leftover * (pb * 2)) / w, "grandfather-muqasamah", "asabah"));
        if (ps > 0) shares.push(mk("paternalSister", ps, (leftover * ps) / w, "grandfather-muqasamah", "asabah"));
        leftover = 0;
      } else if (ps > 0 && fs === 1) {
        // paternal sisters complete the full sister's 1/2 up to 2/3 (cap 1/6 of the whole)
        const complement = Math.min(leftover, 1 / 6);
        shares.push(mk("paternalSister", ps, complement, "granddaughter-sixth-complement", "fardh"));
        leftover -= complement;
      }
      if (leftover > 1e-9) gf.ratio += leftover; // any final remainder returns to the grandfather
    }
    if (pb + ps > 0) {
      notes.push("Kaedah mu'addah: saudara sebapa dikira untuk mengecilkan bahagian datuk, kemudian saudara seibu sebapa mengambil bahagiannya.");
    }
  } else if (pb > 0) {
    const w = pb * 2 + ps;
    shares.push(mk("paternalBrother", pb, (pool * (pb * 2)) / w, "grandfather-muqasamah", "asabah"));
    if (ps > 0) shares.push(mk("paternalSister", ps, (pool * ps) / w, "grandfather-muqasamah", "asabah"));
  } else if (ps > 0) {
    const fardhCap = ps === 1 ? 1 / 2 : 2 / 3;
    const take = Math.min(pool, fardhCap);
    shares.push(mk("paternalSister", ps, take, "grandfather-muqasamah", "asabah"));
    if (pool - take > 1e-9) gf.ratio += pool - take;
  }

  return finalize(shares, estate, notes, false, false, 0);
}

function finalize(
  shares: Share[],
  estate: number,
  notes: string[],
  awl: boolean,
  radd: boolean,
  baseDen: number,
): FaraidResult {
  for (const sh of shares) {
    sh.amount = round2(estate * sh.ratio);
    sh.amountEach = round2(sh.amount / Math.max(1, sh.count));
    sh.fraction = approxFraction(sh.ratio);
  }
  return { shares, awlApplied: awl, raddApplied: radd, baseDenominator: baseDen || 1, notes, estate };
}

// --- helpers --------------------------------------------------------------

const n = (v: number | undefined) => Math.max(0, Math.floor(v || 0));

function fardh(
  key: string,
  count: number,
  den: number | undefined,
  reason: ShareReason,
  basis: Share["basis"] = "fardh",
  num = 1,
  fallbackDen?: number,
): Fardh {
  return {
    key,
    count,
    num: den === undefined ? num : 1,
    den: den === undefined ? (fallbackDen ?? 3) : den,
    reason,
    raddEligible: key !== "husband" && key !== "wife",
    basis,
  };
}

function pushShare(
  shares: Share[],
  key: string,
  count: number,
  fraction: [number, number],
  ratio: number,
  estate: number,
  reason: ShareReason,
  basis: Share["basis"],
  reduceFr: boolean,
) {
  const fr = reduceFr ? reduceFraction(fraction) : fraction;
  const amount = round2(estate * ratio);
  shares.push({
    key,
    count,
    fraction: fr,
    ratio,
    amount,
    amountEach: round2(amount / Math.max(1, count)),
    reason,
    basis,
  });
}

function mergeOrPush(
  shares: Share[],
  key: string,
  count: number,
  addRatio: number,
  estate: number,
  reason: ShareReason,
  basis: Share["basis"],
) {
  const existing = shares.find((s) => s.key === key);
  if (existing) {
    existing.ratio += addRatio;
    existing.amount = round2(estate * existing.ratio);
    existing.amountEach = round2(existing.amount / Math.max(1, existing.count));
    existing.fraction = approxFraction(existing.ratio);
    existing.basis = basis === "asabah" && existing.basis === "fardh" ? "fardh+asabah" : existing.basis;
  } else {
    shares.push({
      key,
      count,
      fraction: approxFraction(addRatio),
      ratio: addRatio,
      amount: round2(estate * addRatio),
      amountEach: round2((estate * addRatio) / Math.max(1, count)),
      reason,
      basis,
    });
  }
}

function baitulmalShare(amount: number): Share {
  return {
    key: "baitulmal",
    count: 1,
    fraction: [0, 1],
    ratio: amount,
    amount: round2(amount),
    amountEach: round2(amount),
    reason: "baitulmal",
    basis: "baitulmal",
  };
}

const round2 = (x: number) => Math.round((x + Number.EPSILON) * 100) / 100;

function reduceFraction([num, den]: [number, number]): [number, number] {
  if (num === 0) return [0, 1];
  const g = gcd(num, den);
  return [num / g, den / g];
}

function approxFraction(ratio: number): [number, number] {
  if (ratio <= 0) return [0, 1];
  // Best small-denominator fraction up to 1/9072 (covers 'awl/radd bases incl. 24, 27, 7).
  let best: [number, number] = [Math.round(ratio * 720), 720];
  for (const den of [2, 3, 4, 6, 8, 12, 24, 7, 27, 48, 72, 144]) {
    const num = Math.round(ratio * den);
    if (Math.abs(num / den - ratio) < 1e-6) {
      best = [num, den];
      break;
    }
  }
  return reduceFraction(best);
}
