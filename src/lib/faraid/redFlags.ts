// KiraFaraid — red flags: calm, plain-BM advisories about a faraid result that
// a family may want to confirm with an authority. These are NOT legal advice —
// every suggested next step points to discussion/verification with the amil,
// pejabat agama, Baitulmal or Mahkamah Syariah.

import type { FaraidInput, FaraidResult } from "./types";
import type { EstateBreakdown } from "./estate";

export type FlagSeverity = "info" | "caution" | "important";

export interface RedFlag {
  id: string;
  severity: FlagSeverity;
  titleBm: string;
  titleEn: string;
  bodyBm: string;
  bodyEn: string;
  nextStepBm: string;
  nextStepEn: string;
}

export interface RedFlagContext {
  input: FaraidInput;
  result: FaraidResult;
  breakdown?: EstateBreakdown | null;
}

const CONFIRM_BM = "Sila sahkan dengan pihak berautoriti seperti amil, pejabat agama atau Mahkamah Syariah.";
const CONFIRM_EN = "Please confirm with an authority such as the amil, religious office or the Syariah Court.";

const SEVERITY_RANK: Record<FlagSeverity, number> = { important: 0, caution: 1, info: 2 };

export function detectRedFlags(ctx: RedFlagContext): RedFlag[] {
  const { input, result, breakdown } = ctx;
  const flags: RedFlag[] = [];

  const hasBasis = (bases: string[]) => result.shares.some((s) => bases.includes(s.basis));
  const siblingKeys = ["fullBrother", "fullSister", "paternalBrother", "paternalSister", "maternalSibling"];
  const siblingCount =
    (input.fullBrothers || 0) +
    (input.fullSisters || 0) +
    (input.paternalBrothers || 0) +
    (input.paternalSisters || 0) +
    (input.maternalSiblings || 0);
  const descendantCount =
    (input.sons || 0) + (input.daughters || 0) + (input.grandsons || 0) + (input.granddaughters || 0);

  // ---- wasiyyah capped (important) ----------------------------------------
  if (breakdown?.wasiyyahCapped === true) {
    flags.push({
      id: "wasiyyah-capped",
      severity: "important",
      titleBm: "Wasiat melebihi had 1/3",
      titleEn: "Bequest exceeds the one-third limit",
      bodyBm:
        "Jumlah wasiat yang dimasukkan melebihi had 1/3 harta, jadi ia telah dihadkan secara automatik kepada 1/3 sebelum faraid dikira.",
      bodyEn:
        "The bequest entered exceeds one-third of the estate, so it was automatically capped at one-third before faraid was calculated.",
      nextStepBm: `Sila sahkan jumlah wasiat dan pelaksanaannya dengan pihak berautoriti. ${CONFIRM_BM}`,
      nextStepEn: `Please confirm the bequest amount and how it is carried out. ${CONFIRM_EN}`,
    });
  }

  // ---- net estate zero / missing (important or caution) -------------------
  // estate <= 0 is a net-zero situation; estate === 0 is ambiguous, so pick
  // net-zero when the breakdown shows deductions consumed the whole estate,
  // otherwise treat it as an un-entered estate value. Only one of the two fires.
  const estate = result.estate;
  if (estate < 0) {
    flags.push(netZeroFlag());
  } else if (estate === 0) {
    const consumed = !!breakdown && breakdown.gross > 0 && breakdown.netFaraid <= 1e-9;
    if (consumed) flags.push(netZeroFlag());
    else
      flags.push({
        id: "estate-missing",
        severity: "caution",
        titleBm: "Nilai harta belum dimasukkan",
        titleEn: "Estate value not entered",
        bodyBm:
          "Nilai harta ialah sifar, jadi pengiraan menunjukkan bahagian sahaja tanpa jumlah wang. Mungkin nilai harta belum dimasukkan.",
        bodyEn:
          "The estate value is zero, so the result shows shares only without amounts. The estate value may not have been entered yet.",
        nextStepBm: `Sila masukkan nilai harta sebenar, atau sahkannya jika tidak pasti. ${CONFIRM_BM}`,
        nextStepEn: `Please enter the actual estate value, or confirm it if unsure. ${CONFIRM_EN}`,
      });
  }

  // ---- high debt (caution) ------------------------------------------------
  if (breakdown && breakdown.debts > 0.5 * breakdown.gross) {
    flags.push({
      id: "high-debt",
      severity: "caution",
      titleBm: "Hutang mengambil sebahagian besar harta",
      titleEn: "Debts consume a large part of the estate",
      bodyBm:
        "Hutang yang dimasukkan melebihi separuh nilai harta kasar, jadi baki untuk waris banyak berkurangan.",
      bodyEn:
        "The debts entered exceed half of the gross estate, so what remains for the heirs is greatly reduced.",
      nextStepBm: `Sila sahkan senarai dan jumlah hutang. ${CONFIRM_BM}`,
      nextStepEn: `Please confirm the list and amount of the debts. ${CONFIRM_EN}`,
    });
  }

  // ---- baitulmal (caution) ------------------------------------------------
  if (hasBasis(["baitulmal"]) || result.shares.some((s) => s.key === "baitulmal")) {
    flags.push({
      id: "baitulmal",
      severity: "caution",
      titleBm: "Sebahagian harta mungkin diserahkan kepada Baitulmal",
      titleEn: "Part of the estate may go to Baitulmal",
      bodyBm:
        "Terdapat baki harta yang tidak diambil oleh mana-mana waris, jadi ia dikira sebagai bahagian Baitulmal.",
      bodyEn: "There is a residue that no heir takes, so it is treated as a Baitulmal portion.",
      nextStepBm: `Sila rujuk pejabat agama atau Baitulmal negeri untuk mengesahkan pengendalian baki ini. ${CONFIRM_BM}`,
      nextStepEn: `Please refer to the religious office or state Baitulmal to confirm how this residue is handled. ${CONFIRM_EN}`,
    });
  }

  // ---- no close heirs (caution) -------------------------------------------
  if (!input.hasSpouse && descendantCount === 0 && !input.father && !input.mother) {
    flags.push({
      id: "no-close-heirs",
      severity: "caution",
      titleBm: "Tiada waris terdekat dimasukkan",
      titleEn: "No close heirs entered",
      bodyBm:
        "Tiada pasangan, keturunan atau ibu bapa dimasukkan, jadi pembahagian bergantung pada waris yang lebih jauh.",
      bodyEn:
        "No spouse, descendants or parents were entered, so distribution relies on more distant heirs.",
      nextStepBm: `Sila sahkan senarai waris yang masih hidup. ${CONFIRM_BM}`,
      nextStepEn: `Please confirm the list of surviving heirs. ${CONFIRM_EN}`,
    });
  }

  // ---- harta sepencarian (info) -------------------------------------------
  if (breakdown && breakdown.hartaSepencarianSpouse > 0) {
    flags.push({
      id: "harta-sepencarian",
      severity: "info",
      titleBm: "Bahagian harta sepencarian diasingkan",
      titleEn: "Harta sepencarian portion set aside",
      bodyBm:
        "Sebahagian harta telah diasingkan sebagai bahagian harta sepencarian pasangan sebelum baki diagihkan secara faraid.",
      bodyEn:
        "A portion was set aside as the spouse's harta sepencarian share before the remainder was distributed by faraid.",
      nextStepBm: `Sila bincang dan sahkan pengiraan harta sepencarian. ${CONFIRM_BM}`,
      nextStepEn: `Please discuss and confirm the harta sepencarian calculation. ${CONFIRM_EN}`,
    });
  }

  // ---- many siblings (info) -----------------------------------------------
  if (siblingCount >= 4 && result.shares.some((s) => siblingKeys.includes(s.key))) {
    flags.push({
      id: "many-siblings",
      severity: "info",
      titleBm: "Ramai adik-beradik terlibat",
      titleEn: "Many siblings involved",
      bodyBm:
        "Terdapat empat atau lebih adik-beradik dalam pengiraan, dan pembahagian antara mereka boleh menjadi rumit.",
      bodyEn:
        "There are four or more siblings in the calculation, and distribution among them can be complex.",
      nextStepBm: `Sila semak status setiap adik-beradik (seibu sebapa, sebapa atau seibu). ${CONFIRM_BM}`,
      nextStepEn: `Please review each sibling's status (full, paternal or maternal). ${CONFIRM_EN}`,
    });
  }

  // ---- daughters only (info) ----------------------------------------------
  const residualToOthers = hasBasis(["asabah", "fardh+asabah", "radd", "fardh+radd", "baitulmal"]) || result.raddApplied;
  if ((input.daughters || 0) > 0 && (input.sons || 0) === 0 && residualToOthers) {
    flags.push({
      id: "daughters-only",
      severity: "info",
      titleBm: "Anak perempuan tanpa anak lelaki",
      titleEn: "Daughters with no sons",
      bodyBm:
        "Kerana tiada anak lelaki, sebahagian baki harta mungkin pergi kepada waris lain (seperti bapa atau adik-beradik) atau dikembalikan kepada waris. Ini kadangkala mengejutkan keluarga.",
      bodyEn:
        "Because there is no son, part of the residue may go to other heirs (such as the father or siblings) or be returned to the heirs. This can surprise families.",
      nextStepBm: `Sila bincang pembahagian baki ini. ${CONFIRM_BM}`,
      nextStepEn: `Please discuss this residual distribution. ${CONFIRM_EN}`,
    });
  }

  // ---- 'awl applied (info) ------------------------------------------------
  if (result.awlApplied) {
    flags.push({
      id: "awl-applied",
      severity: "info",
      titleBm: "Kaedah 'Awl digunakan",
      titleEn: "'Awl applied",
      bodyBm:
        "Jumlah bahagian tetap melebihi harta, jadi setiap bahagian dikecilkan secara berkadar ('awl). Ini pengiraan biasa dalam faraid.",
      bodyEn:
        "The fixed shares exceeded the estate, so each share was scaled down proportionally ('awl). This is a normal faraid calculation.",
      nextStepBm: `Sila sahkan jika ingin penjelasan lanjut. ${CONFIRM_BM}`,
      nextStepEn: `Please confirm if you would like a further explanation. ${CONFIRM_EN}`,
    });
  }

  // ---- radd applied (info) ------------------------------------------------
  if (result.raddApplied) {
    flags.push({
      id: "radd-applied",
      severity: "info",
      titleBm: "Kaedah Radd digunakan",
      titleEn: "Radd applied",
      bodyBm:
        "Terdapat lebihan harta selepas bahagian tetap, jadi ia dikembalikan kepada waris bahagian tetap (kecuali pasangan) secara berkadar (radd). Ini pengiraan biasa dalam faraid.",
      bodyEn:
        "There was a surplus after the fixed shares, so it was returned to the fixed-share heirs (except the spouse) proportionally (radd). This is a normal faraid calculation.",
      nextStepBm: `Sila sahkan jika ingin penjelasan lanjut. ${CONFIRM_BM}`,
      nextStepEn: `Please confirm if you would like a further explanation. ${CONFIRM_EN}`,
    });
  }

  return flags.sort((a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity]);
}

function netZeroFlag(): RedFlag {
  return {
    id: "net-zero",
    severity: "important",
    titleBm: "Tiada harta bersih untuk diagihkan",
    titleEn: "No net estate to distribute",
    bodyBm:
      "Selepas tolakan seperti hutang, pengurusan jenazah dan wasiat, tiada baki harta yang tinggal untuk diagihkan secara faraid.",
    bodyEn:
      "After deductions such as debts, funeral costs and the bequest, there is no remaining estate to distribute by faraid.",
    nextStepBm: `Sila semak semula nilai harta dan tolakan. ${CONFIRM_BM}`,
    nextStepEn: `Please review the estate value and the deductions. ${CONFIRM_EN}`,
  };
}
