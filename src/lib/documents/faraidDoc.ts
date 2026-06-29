// Maps an engine FaraidResult (grouped shares) + named heirs into per-person
// document rows. A "son" group of 2 with names ["Ahmad","Bakar"] becomes two
// rows, each with the per-person amount.
import type { FaraidResult } from "../faraid/types";
import { heirLabel, fractionText, type Lang } from "../faraid/explain";
import type { Heir } from "../account/types";

export interface FaraidDocRow {
  name: string;
  relationLabel: string;
  fraction: string;
  shared: boolean;
  amount: number;
}

export interface FaraidDocVM {
  rows: FaraidDocRow[];
  estate: number;
  notes: string[];
  awl: boolean;
  radd: boolean;
}

export function buildFaraidDoc(result: FaraidResult, heirs: Heir[] = [], lang: Lang = "bm"): FaraidDocVM {
  const namesByRelation = new Map<string, string[]>();
  for (const h of heirs) {
    if (!h.name) continue;
    const a = namesByRelation.get(h.relation) ?? [];
    a.push(h.name);
    namesByRelation.set(h.relation, a);
  }

  const rows: FaraidDocRow[] = [];
  for (const s of result.shares) {
    const label = heirLabel(s.key, lang);
    const frac = fractionText(s);
    const names = namesByRelation.get(s.key) ?? [];
    const count = Math.max(1, s.count);
    for (let i = 0; i < count; i++) {
      rows.push({
        name: names[i] ?? (count > 1 ? `${label} ${i + 1}` : label),
        relationLabel: label,
        fraction: frac,
        shared: count > 1,
        amount: s.amountEach,
      });
    }
  }

  return {
    rows,
    estate: result.estate,
    notes: result.notes,
    awl: result.awlApplied,
    radd: result.raddApplied,
  };
}
