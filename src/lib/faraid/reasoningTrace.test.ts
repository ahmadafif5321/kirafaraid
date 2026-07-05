import { describe, it, expect } from "vitest";
import { calculateFaraid } from "./engine";
import { reasoningTrace, type TraceStep, type TraceKind } from "./reasoningTrace";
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

function trace(input: FaraidInput): TraceStep[] {
  return reasoningTrace(input, calculateFaraid(input));
}

const kinds = (steps: TraceStep[]): TraceKind[] => steps.map((s) => s.kind);
const fardhFor = (steps: TraceStep[]) =>
  steps.filter((s) => s.kind === "fardh").map((s) => s.id);

describe("reasoningTrace — structural invariants", () => {
  const cases: Record<string, FaraidInput> = {
    "husband deceased, wife + sons + daughter + mother": make({
      estate: 120000,
      deceasedGender: "male",
      hasSpouse: true,
      sons: 2,
      daughters: 1,
      mother: true,
    }),
    umariyyatayn: make({
      estate: 90000,
      deceasedGender: "female",
      hasSpouse: true,
      father: true,
      mother: true,
    }),
    awl: make({
      estate: 60000,
      deceasedGender: "female",
      hasSpouse: true,
      mother: true,
      fullSisters: 2,
    }),
    radd: make({ estate: 30000, mother: true, daughters: 1 }),
    baitulmal: make({ estate: 50000 }),
  };

  it("every step has non-empty bilingual title + body, and ids are unique", () => {
    for (const [name, input] of Object.entries(cases)) {
      const steps = trace(input);
      expect(steps.length, name).toBeGreaterThan(0);
      const ids = new Set<string>();
      for (const s of steps) {
        expect(s.titleBm.trim(), `${name}/${s.id} titleBm`).not.toBe("");
        expect(s.titleEn.trim(), `${name}/${s.id} titleEn`).not.toBe("");
        expect(s.bodyBm.trim(), `${name}/${s.id} bodyBm`).not.toBe("");
        expect(s.bodyEn.trim(), `${name}/${s.id} bodyEn`).not.toBe("");
        expect(ids.has(s.id), `${name} duplicate id ${s.id}`).toBe(false);
        ids.add(s.id);
      }
    }
  });

  it("always starts with a single context step carrying the disclaimer", () => {
    for (const [name, input] of Object.entries(cases)) {
      const steps = trace(input);
      expect(steps[0].kind, name).toBe("context");
      expect(kinds(steps).filter((k) => k === "context").length, name).toBe(1);
      expect(steps[0].bodyBm, name).toContain("panduan");
    }
  });
});

describe("reasoningTrace — case behaviour", () => {
  it("husband deceased, wife + 2 sons + 1 daughter + mother: fardh for wife & mother, one 2:1 asabah, no awl/radd/baitulmal", () => {
    const input = make({
      estate: 120000,
      deceasedGender: "male",
      hasSpouse: true,
      sons: 2,
      daughters: 1,
      mother: true,
    });
    const result = calculateFaraid(input);
    const steps = reasoningTrace(input, result);

    expect(kinds(steps)).toContain("context");
    expect(fardhFor(steps)).toEqual(expect.arrayContaining(["fardh-wife", "fardh-mother"]));

    const asabah = steps.filter((s) => s.kind === "asabah");
    expect(asabah).toHaveLength(1);
    // Mixed-gender son+daughter residuary -> the 2:1 rule must be stated.
    expect(asabah[0].bodyBm).toContain("2:1");
    expect(asabah[0].bodyEn).toContain("2:1");

    expect(kinds(steps)).not.toContain("awl");
    expect(kinds(steps)).not.toContain("radd");
    expect(kinds(steps)).not.toContain("baitulmal");
  });

  it("umariyyatayn: mother fardh step references the remainder (baki)", () => {
    const input = make({
      estate: 90000,
      deceasedGender: "female",
      hasSpouse: true,
      father: true,
      mother: true,
    });
    const result = calculateFaraid(input);
    const motherShare = result.shares.find((s) => s.key === "mother");
    // Guard the assumption: engine really used the Umariyyatayn reason.
    expect(motherShare?.reason).toBe("mother-third-of-remainder");

    const steps = reasoningTrace(input, result);
    const motherStep = steps.find((s) => s.id === "fardh-mother");
    expect(motherStep).toBeDefined();
    expect(motherStep!.bodyBm).toContain("baki");
    expect(motherStep!.bodyEn.toLowerCase()).toContain("remainder");
  });

  it("awl case: awl step present exactly when the engine sets awlApplied", () => {
    const input = make({
      estate: 60000,
      deceasedGender: "female",
      hasSpouse: true,
      mother: true,
      fullSisters: 2,
    });
    const result = calculateFaraid(input);
    expect(result.awlApplied).toBe(true);

    const steps = reasoningTrace(input, result);
    const awl = steps.filter((s) => s.kind === "awl");
    expect(awl).toHaveLength(1);
    expect(awl[0].bodyBm).toContain(String(result.baseDenominator));
  });

  it("radd case: radd step present exactly when the engine sets raddApplied", () => {
    const input = make({ estate: 30000, mother: true, daughters: 1 });
    const result = calculateFaraid(input);
    expect(result.raddApplied).toBe(true);

    const steps = reasoningTrace(input, result);
    expect(kinds(steps).filter((k) => k === "radd")).toHaveLength(1);
  });

  it("baitulmal case: baitulmal step present when the estate falls to Baitulmal", () => {
    const input = make({ estate: 50000 });
    const result = calculateFaraid(input);
    expect(result.shares.some((s) => s.key === "baitulmal")).toBe(true);

    const steps = reasoningTrace(input, result);
    expect(kinds(steps).filter((k) => k === "baitulmal")).toHaveLength(1);
  });

  it("does not emit an asabah step when every heir takes a fixed share (no residuary)", () => {
    // Radd case: only fardh heirs, no asabah.
    const input = make({ estate: 30000, mother: true, daughters: 1 });
    const steps = trace(input);
    expect(kinds(steps)).not.toContain("asabah");
  });

  it("does not state the 2:1 rule for a single-gender residuary group", () => {
    // Son only -> residuary is all male; no 2:1 phrasing.
    const input = make({ estate: 100000, deceasedGender: "male", sons: 2 });
    const steps = trace(input);
    const asabah = steps.find((s) => s.kind === "asabah");
    expect(asabah).toBeDefined();
    expect(asabah!.bodyBm).not.toContain("2:1");
  });
});
