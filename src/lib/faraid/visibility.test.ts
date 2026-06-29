import { describe, it, expect } from "vitest";
import { fieldVisibility, zeroHiddenFields, summariseHeirs, type HeirForm } from "./visibility";
import { calculateFaraid } from "./engine";
import type { FaraidInput } from "./types";

const base: HeirForm = {
  deceasedGender: "male", hasSpouse: false, wivesCount: 1, sons: 0, daughters: 0,
  grandsons: 0, granddaughters: 0, father: false, mother: false,
  paternalGrandfather: false, paternalGrandmother: false, maternalGrandmother: false,
  fullBrothers: 0, fullSisters: 0, paternalBrothers: 0, paternalSisters: 0, maternalSiblings: 0,
};
const f = (o: Partial<HeirForm>): HeirForm => ({ ...base, ...o });
const toInput = (h: HeirForm): FaraidInput => ({ ...h, estate: 240000 });

describe("fieldVisibility", () => {
  it("hides grandchildren and all siblings when there is a son", () => {
    const v = fieldVisibility(f({ sons: 1 }));
    expect(v.grandchildren).toBe(false);
    expect(v.agnaticSiblings).toBe(false);
    expect(v.maternalSiblings).toBe(false);
    expect(v.siblingsStep).toBe(false);
  });
  it("hides grandfather and all siblings when the father is alive", () => {
    const v = fieldVisibility(f({ father: true }));
    expect(v.grandfather).toBe(false);
    expect(v.agnaticSiblings).toBe(false);
    expect(v.maternalSiblings).toBe(false);
  });
  it("keeps full/paternal siblings visible with only daughters, but hides maternal", () => {
    const v = fieldVisibility(f({ daughters: 2 }));
    expect(v.agnaticSiblings).toBe(true);
    expect(v.maternalSiblings).toBe(false);
    expect(v.siblingsStep).toBe(true);
  });
  it("hides agnatic siblings when grandfather is present with daughters (engine normal path)", () => {
    const v = fieldVisibility(f({ daughters: 2, paternalGrandfather: true }));
    expect(v.agnaticSiblings).toBe(false);
    expect(v.siblingsStep).toBe(false);
  });
  it("shows everything when no blockers", () => {
    const v = fieldVisibility(base);
    expect(v.grandchildren && v.grandfather && v.agnaticSiblings && v.maternalSiblings).toBe(true);
  });
});

describe("zeroHiddenFields", () => {
  it("zeroes stale sibling/grandchild counts when a son is present", () => {
    const z = zeroHiddenFields(f({ sons: 1, fullBrothers: 3, grandsons: 2 }));
    expect(z.fullBrothers).toBe(0);
    expect(z.grandsons).toBe(0);
    expect(z.sons).toBe(1);
  });
});

describe("safety: hiding never changes the result", () => {
  const cases: Partial<HeirForm>[] = [
    { hasSpouse: true, sons: 2, daughters: 1, fullBrothers: 3, grandsons: 2 },
    { father: true, mother: true, sons: 1, paternalGrandfather: true, maternalSiblings: 4 },
    { daughters: 2, fullSisters: 1, maternalSiblings: 2, paternalGrandmother: true },
    { hasSpouse: true, deceasedGender: "female", fullBrothers: 1, paternalGrandfather: true },
  ];
  for (const [i, c] of cases.entries()) {
    it(`case ${i} is invariant to zeroing hidden fields`, () => {
      const raw = calculateFaraid(toInput(f(c)));
      const zeroed = calculateFaraid(toInput(zeroHiddenFields(f(c))));
      expect(zeroed.shares.map((s) => [s.key, s.amount])).toEqual(raw.shares.map((s) => [s.key, s.amount]));
    });
  }
});

describe("summariseHeirs", () => {
  it("lists present heirs in plain BM", () => {
    const s = summariseHeirs(f({ hasSpouse: true, sons: 2, daughters: 1 }), "bm");
    expect(s).toContain("isteri");
    expect(s).toContain("2 anak lelaki");
    expect(s).toContain("1 anak perempuan");
  });
});
