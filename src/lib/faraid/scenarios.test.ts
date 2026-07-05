import { describe, it, expect } from "vitest";
import { SCENARIOS, applyScenario, type Scenario } from "./scenarios";
import type { HeirForm } from "./visibility";
import { calculateFaraid } from "./engine";

const zeroed: HeirForm = {
  deceasedGender: "male",
  hasSpouse: false,
  wivesCount: 1,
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
const validKeys = new Set(Object.keys(zeroed));

describe("SCENARIOS", () => {
  it("has exactly 6 scenarios", () => {
    expect(SCENARIOS.length).toBe(6);
  });

  it("has unique ids", () => {
    const ids = SCENARIOS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every prefill key is a valid HeirForm key", () => {
    for (const s of SCENARIOS) {
      for (const key of Object.keys(s.prefill)) {
        expect(validKeys.has(key), `scenario ${s.id} has invalid key ${key}`).toBe(true);
      }
    }
  });

  it("every scenario includes deceasedGender in its prefill", () => {
    for (const s of SCENARIOS) {
      expect(s.prefill.deceasedGender, `scenario ${s.id} missing deceasedGender`).toBeDefined();
    }
  });

  for (const s of SCENARIOS) {
    it(`"${s.id}" produces a valid faraid result`, () => {
      const form = applyScenario(zeroed, s);
      const result = calculateFaraid({ ...form, estate: 120000 });
      expect(result.shares.length).toBeGreaterThan(0);
    });
  }

  it('"kemungkinan-baitulmal" yields a baitulmal share', () => {
    const s = SCENARIOS.find((sc) => sc.id === "kemungkinan-baitulmal") as Scenario;
    const form = applyScenario(zeroed, s);
    const result = calculateFaraid({ ...form, estate: 120000 });
    expect(result.shares.some((sh) => sh.key === "baitulmal")).toBe(true);
  });
});

describe("applyScenario", () => {
  it("does not mutate its base argument", () => {
    const base = { ...zeroed };
    const snapshot = { ...base };
    applyScenario(base, SCENARIOS[0]);
    expect(base).toEqual(snapshot);
  });

  it("merges prefill over the base, leaving other fields intact", () => {
    const base = { ...zeroed, maternalGrandmother: true };
    const merged = applyScenario(base, SCENARIOS[0]);
    expect(merged.maternalGrandmother).toBe(true);
    expect(merged.deceasedGender).toBe("male");
    expect(merged.hasSpouse).toBe(true);
    expect(merged.sons).toBe(1);
    expect(merged.daughters).toBe(1);
  });
});
