// KiraFaraid — Sadaqah helpers (pure, testable).
import type { SadaqahCategory, SadaqahPledge, SadaqahStats } from "./types";
import { CATEGORIES } from "./causes";

const round2 = (x: number) => Math.round((x + Number.EPSILON) * 100) / 100;

/** Suggested sadaqah amounts as a fraction of a base amount (e.g. a faraid share). */
export const SUGGESTED_PERCENTS = [1, 2.5, 5, 10] as const;

export function suggestSadaqah(base: number): { percent: number; amount: number }[] {
  const b = Math.max(0, base || 0);
  return SUGGESTED_PERCENTS.map((percent) => ({ percent, amount: round2((b * percent) / 100) }));
}

/** Anonymous donors are recorded as "Hamba Allah". */
export function donorLabel(name?: string): string {
  const n = (name ?? "").trim();
  return n.length > 0 ? n : "Hamba Allah";
}

export interface PledgeValidation {
  valid: boolean;
  errors: string[];
  clean?: SadaqahPledge;
}

/** Validate + normalise an incoming pledge. Rejects junk and caps absurd values. */
export function validatePledge(input: Partial<SadaqahPledge>): PledgeValidation {
  const errors: string[] = [];
  const amount = Number(input.amount);
  if (!Number.isFinite(amount) || amount <= 0) errors.push("Jumlah sumbangan mesti lebih daripada sifar.");
  if (amount > 1_000_000_000) errors.push("Jumlah sumbangan terlalu besar.");
  const category = input.category as SadaqahCategory;
  if (!CATEGORIES.includes(category)) errors.push("Kategori tidak sah.");

  if (errors.length > 0) return { valid: false, errors };

  return {
    valid: true,
    errors: [],
    clean: {
      amount: round2(amount),
      category,
      causeId: str(input.causeId, 64),
      recipient: str(input.recipient, 120),
      donorName: str(input.donorName, 80),
      note: str(input.note, 280),
      fromFaraid: !!input.fromFaraid,
    },
  };
}

function str(v: unknown, max: number): string | undefined {
  if (typeof v !== "string") return undefined;
  const t = v.trim();
  return t ? t.slice(0, max) : undefined;
}

/** Fold a list of pledges into totals by category. */
export function summarise(pledges: { category: SadaqahCategory; amount: number }[]): SadaqahStats {
  const map = new Map<SadaqahCategory, { count: number; amount: number }>();
  let totalAmount = 0;
  for (const p of pledges) {
    const e = map.get(p.category) ?? { count: 0, amount: 0 };
    e.count += 1;
    e.amount = round2(e.amount + p.amount);
    map.set(p.category, e);
    totalAmount = round2(totalAmount + p.amount);
  }
  const byCategory = [...map.entries()]
    .map(([category, v]) => ({ category, ...v }))
    .sort((a, b) => b.amount - a.amount);
  return { totalPledges: pledges.length, totalAmount, byCategory };
}
