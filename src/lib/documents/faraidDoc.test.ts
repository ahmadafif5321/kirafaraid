import { describe, it, expect } from "vitest";
import { calculateFaraid } from "../faraid/engine";
import type { FaraidInput } from "../faraid/types";
import { buildFaraidDoc } from "./faraidDoc";

const base: FaraidInput = {
  estate: 0, deceasedGender: "male", hasSpouse: false, sons: 0, daughters: 0,
  grandsons: 0, granddaughters: 0, father: false, mother: false,
  paternalGrandfather: false, paternalGrandmother: false, maternalGrandmother: false,
  fullBrothers: 0, fullSisters: 0, paternalBrothers: 0, paternalSisters: 0, maternalSiblings: 0,
};

describe("buildFaraidDoc", () => {
  it("expands grouped shares into named per-person rows", () => {
    const result = calculateFaraid({ ...base, hasSpouse: true, sons: 2, daughters: 1, estate: 240000 });
    const vm = buildFaraidDoc(result, [
      { relation: "son", name: "Ahmad" },
      { relation: "son", name: "Bakar" },
      { relation: "daughter", name: "Aisyah" },
    ]);
    const byName = (n: string) => vm.rows.find((r) => r.name === n);
    expect(byName("Ahmad")?.amount).toBe(84000);
    expect(byName("Bakar")?.amount).toBe(84000);
    expect(byName("Aisyah")?.amount).toBe(42000);
    const wife = vm.rows.find((r) => r.relationLabel.includes("Isteri"));
    expect(wife?.amount).toBe(30000);
    // per-person rows sum to the estate
    expect(vm.rows.reduce((s, r) => s + r.amount, 0)).toBe(240000);
  });

  it("falls back to 'Label N' when a name is missing", () => {
    const result = calculateFaraid({ ...base, sons: 2, estate: 100000 });
    const vm = buildFaraidDoc(result, []); // no names
    expect(vm.rows).toHaveLength(2);
    expect(vm.rows[0].name).toMatch(/Anak lelaki 1/);
    expect(vm.rows[1].name).toMatch(/Anak lelaki 2/);
  });
});
