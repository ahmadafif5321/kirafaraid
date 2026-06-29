// e-Faraid cross-validation — comparator.
// Runs each golden case through the engine and checks every heir's fraction matches.

import { calculateFaraid } from "../engine";
import type { FaraidInput } from "../types";
import { GOLDEN, DEFAULTS, type GoldenCase } from "./golden";

// Large round estate so 2-dp rounding never affects the fraction comparison.
const E = 100_000_000;
const EPS = 1e-6;

export interface Mismatch {
  heir: string;
  expected: string;
  got: string;
}
export interface CaseResult {
  id: string;
  source: string;
  pass: boolean;
  mismatches: Mismatch[];
}

export function validateCase(c: GoldenCase): CaseResult {
  const input: FaraidInput = { ...DEFAULTS, ...c.input, estate: E };
  const result = calculateFaraid(input);

  // Fold engine shares into heir -> fraction-of-estate (amount is always correct, even for baitulmal).
  const got = new Map<string, number>();
  for (const s of result.shares) {
    got.set(s.key, (got.get(s.key) ?? 0) + s.amount / E);
  }

  const mismatches: Mismatch[] = [];
  const expectedKeys = new Set(Object.keys(c.expected));

  for (const [heir, [num, den]] of Object.entries(c.expected)) {
    const ef = num / den;
    const gf = got.get(heir) ?? 0;
    if (Math.abs(ef - gf) > EPS) {
      mismatches.push({ heir, expected: `${num}/${den}`, got: asFraction(gf) });
    }
  }
  // Any heir the engine paid that the case did not expect.
  for (const [heir, gf] of got) {
    if (!expectedKeys.has(heir) && gf > EPS) {
      mismatches.push({ heir, expected: "0", got: asFraction(gf) });
    }
  }

  return { id: c.id, source: c.source, pass: mismatches.length === 0, mismatches };
}

export function runValidation(): CaseResult[] {
  return GOLDEN.map(validateCase);
}

/** Render a decimal as the nearest small fraction for readable reports. */
export function asFraction(x: number): string {
  if (x <= EPS) return "0";
  for (let den = 1; den <= 1000; den++) {
    const num = Math.round(x * den);
    if (Math.abs(num / den - x) < EPS) return den === 1 ? `${num}` : `${num}/${den}`;
  }
  return x.toFixed(4);
}
