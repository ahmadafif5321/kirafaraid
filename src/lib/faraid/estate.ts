// KiraFaraid — estate pre-step (optional). Malaysian distribution order:
//   1. Funeral (pengurusan jenazah)
//   2. Debts (hutang)
//   3. Harta sepencarian — surviving spouse's share of jointly-acquired property, taken first
//   4. Wasiyyah (bequest) — capped at 1/3 of what remains
//   5. Faraid — applied to the remainder
//
// The spouse's harta-sepencarian portion is OUTSIDE faraid; the spouse may still inherit
// from the deceased's remaining share via the faraid calculation.

export interface EstateInput {
  /** Gross estate value (RM). */
  gross: number;
  funeral?: number;
  debts?: number;
  /** Enable the harta sepencarian split. */
  hartaSepencarian?: boolean;
  /** Value of jointly-acquired property (RM). Defaults to the post-debt estate if omitted. */
  hartaSepencarianAmount?: number;
  /** Surviving spouse's fraction of the joint property (0–1). Default 0.5. */
  spouseShareRatio?: number;
  /** Requested bequest (RM). Auto-capped at 1/3 of the post-sepencarian estate. */
  wasiyyah?: number;
}

export interface EstateBreakdown {
  gross: number;
  funeral: number;
  debts: number;
  hartaSepencarianSpouse: number;
  wasiyyah: number;
  wasiyyahCapped: boolean;
  /** Net estate that enters the faraid calculation. */
  netFaraid: number;
  steps: { label: string; amount: number }[];
}

const clamp0 = (v: number | undefined) => Math.max(0, v || 0);

export function computeNetEstate(input: EstateInput): EstateBreakdown {
  const gross = clamp0(input.gross);
  const funeral = Math.min(clamp0(input.funeral), gross);
  const debts = Math.min(clamp0(input.debts), gross - funeral);
  const afterFuneralDebts = gross - funeral - debts;

  const ratio = Math.min(1, Math.max(0, input.spouseShareRatio ?? 0.5));
  const jointBase = input.hartaSepencarian
    ? Math.min(clamp0(input.hartaSepencarianAmount ?? afterFuneralDebts), afterFuneralDebts)
    : 0;
  const hartaSepencarianSpouse = round2(jointBase * ratio);
  const afterSepencarian = afterFuneralDebts - hartaSepencarianSpouse;

  const wasiyyahReq = clamp0(input.wasiyyah);
  const cap = afterSepencarian / 3;
  const wasiyyah = round2(Math.min(wasiyyahReq, cap));
  const wasiyyahCapped = wasiyyahReq > cap + 1e-6;

  const netFaraid = round2(afterSepencarian - wasiyyah);

  return {
    gross,
    funeral,
    debts,
    hartaSepencarianSpouse,
    wasiyyah,
    wasiyyahCapped,
    netFaraid,
    steps: [
      { label: "Harta kasar", amount: round2(gross) },
      { label: "Tolak pengurusan jenazah", amount: -funeral },
      { label: "Tolak hutang", amount: -debts },
      { label: "Tolak bahagian harta sepencarian pasangan", amount: -hartaSepencarianSpouse },
      { label: "Tolak wasiat (maks 1/3)", amount: -wasiyyah },
      { label: "Baki untuk faraid", amount: netFaraid },
    ],
  };
}

const round2 = (x: number) => Math.round((x + Number.EPSILON) * 100) / 100;
