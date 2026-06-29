import { describe, it, expect } from "vitest";
import { calculateFaraid } from "./engine";
import type { FaraidInput } from "./types";

const base: FaraidInput = {
  estate: 0,
  deceasedGender: "male",
  hasSpouse: false,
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
};

const make = (o: Partial<FaraidInput>): FaraidInput => ({ ...base, ...o });

function share(r: ReturnType<typeof calculateFaraid>, key: string) {
  return r.shares.find((s) => s.key === key);
}
/** assert a heir's ratio (group) to 6 dp */
function expectRatio(r: ReturnType<typeof calculateFaraid>, key: string, ratio: number) {
  const s = share(r, key);
  expect(s, `expected heir "${key}" to be present`).toBeTruthy();
  expect(s!.ratio).toBeCloseTo(ratio, 6);
}

describe("KiraFaraid engine — Shafi'i / e-Faraid cases", () => {
  it("Umariyyatayn (female deceased): husband 1/2, mother 1/6, father 1/3", () => {
    const r = calculateFaraid(make({ deceasedGender: "female", hasSpouse: true, father: true, mother: true, estate: 60000 }));
    expectRatio(r, "husband", 1 / 2);
    expectRatio(r, "mother", 1 / 6);
    expectRatio(r, "father", 1 / 3);
    expect(share(r, "father")!.amount).toBe(20000);
  });

  it("Umariyyatayn (male deceased): wife 1/4, mother 1/4, father 1/2", () => {
    const r = calculateFaraid(make({ hasSpouse: true, father: true, mother: true, estate: 40000 }));
    expectRatio(r, "wife", 1 / 4);
    expectRatio(r, "mother", 1 / 4);
    expectRatio(r, "father", 1 / 2);
  });

  it("Wife + 2 sons + 2 daughters: wife 1/8, residue 2:1", () => {
    const r = calculateFaraid(make({ hasSpouse: true, sons: 2, daughters: 2, estate: 96000 }));
    expectRatio(r, "wife", 1 / 8);
    expect(share(r, "son")!.amount).toBe(56000);
    expect(share(r, "daughter")!.amount).toBe(28000);
    expect(share(r, "son")!.amountEach).toBe(28000);
    expect(share(r, "daughter")!.amountEach).toBe(14000);
  });

  it("1 daughter + mother + father: daughter 1/2, mother 1/6, father 1/3 (fardh+residue)", () => {
    const r = calculateFaraid(make({ daughters: 1, mother: true, father: true, estate: 60000 }));
    expectRatio(r, "daughter", 1 / 2);
    expectRatio(r, "mother", 1 / 6);
    expectRatio(r, "father", 1 / 3);
    expect(share(r, "father")!.basis).toContain("asabah");
  });

  it("mother + father + 1 son: father 1/6, mother 1/6, son residue 2/3", () => {
    const r = calculateFaraid(make({ sons: 1, mother: true, father: true, estate: 60000 }));
    expectRatio(r, "father", 1 / 6);
    expectRatio(r, "mother", 1 / 6);
    expectRatio(r, "son", 2 / 3);
  });

  it("husband + 1 full sister: 1/2 + 1/2, exact", () => {
    const r = calculateFaraid(make({ deceasedGender: "female", hasSpouse: true, fullSisters: 1, estate: 50000 }));
    expectRatio(r, "husband", 1 / 2);
    expectRatio(r, "fullSister", 1 / 2);
    expect(r.awlApplied).toBe(false);
    expect(r.raddApplied).toBe(false);
  });

  it("mother + 2 daughters: radd -> daughters 4/5, mother 1/5", () => {
    const r = calculateFaraid(make({ daughters: 2, mother: true, estate: 60000 }));
    expectRatio(r, "daughter", 4 / 5);
    expectRatio(r, "mother", 1 / 5);
    expect(r.raddApplied).toBe(true);
  });

  it("wife + mother + 2 daughters: radd excludes spouse", () => {
    const r = calculateFaraid(make({ hasSpouse: true, daughters: 2, mother: true, estate: 80000 }));
    expectRatio(r, "wife", 1 / 8);
    expect(share(r, "daughter")!.amount).toBe(56000);
    expect(share(r, "mother")!.amount).toBe(14000);
  });

  it("husband + 2 full sisters + mother: 'awl 6 -> 8", () => {
    const r = calculateFaraid(make({ deceasedGender: "female", hasSpouse: true, fullSisters: 2, mother: true, estate: 24000 }));
    expect(r.awlApplied).toBe(true);
    expect(r.baseDenominator).toBe(8);
    expectRatio(r, "husband", 3 / 8);
    expectRatio(r, "fullSister", 1 / 2);
    expectRatio(r, "mother", 1 / 8);
  });

  it("wife only: 1/4, remainder to Baitulmal", () => {
    const r = calculateFaraid(make({ hasSpouse: true, estate: 40000 }));
    expectRatio(r, "wife", 1 / 4);
    expect(share(r, "baitulmal")!.amount).toBe(30000);
  });

  it("total distributed always equals the estate", () => {
    const cases: Partial<FaraidInput>[] = [
      { hasSpouse: true, sons: 3, daughters: 1, estate: 100000 },
      { deceasedGender: "female", hasSpouse: true, father: true, mother: true, estate: 33333 },
      { daughters: 2, mother: true, father: true, estate: 90000 },
      { hasSpouse: true, daughters: 1, granddaughters: 2, mother: true, estate: 72000 },
      { maternalSiblings: 2, fullSisters: 1, mother: true, hasSpouse: true, deceasedGender: "female", estate: 60000 },
    ];
    for (const c of cases) {
      const r = calculateFaraid(make(c));
      const total = r.shares.reduce((acc, s) => acc + s.amount, 0);
      expect(Math.abs(total - (c.estate ?? 0))).toBeLessThanOrEqual(1);
    }
  });
});
