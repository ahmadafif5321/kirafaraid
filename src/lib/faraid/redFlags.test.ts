import { describe, it, expect } from "vitest";
import { calculateFaraid } from "./engine";
import { computeNetEstate } from "./estate";
import { detectRedFlags } from "./redFlags";
import type { FaraidInput } from "./types";

const base: FaraidInput = {
  estate: 24000,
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

const ids = (patch: Partial<FaraidInput>, breakdown?: ReturnType<typeof computeNetEstate> | null) => {
  const input = { ...base, ...patch };
  const result = calculateFaraid(input);
  return detectRedFlags({ input, result, breakdown }).map((f) => f.id);
};

describe("detectRedFlags — each flag fires", () => {
  it("wasiyyah-capped", () => {
    const breakdown = computeNetEstate({ gross: 30000, wasiyyah: 20000 });
    expect(breakdown.wasiyyahCapped).toBe(true);
    expect(ids({ estate: breakdown.netFaraid, hasSpouse: true, sons: 1 }, breakdown)).toContain("wasiyyah-capped");
  });

  it("harta-sepencarian", () => {
    const breakdown = computeNetEstate({ gross: 40000, hartaSepencarian: true });
    expect(breakdown.hartaSepencarianSpouse).toBeGreaterThan(0);
    expect(ids({ estate: breakdown.netFaraid, hasSpouse: true, sons: 1 }, breakdown)).toContain("harta-sepencarian");
  });

  it("baitulmal", () => {
    expect(ids({ hasSpouse: true })).toContain("baitulmal");
  });

  it("net-zero (deductions consumed the estate), and estate-missing does NOT also fire", () => {
    const breakdown = computeNetEstate({ gross: 10000, debts: 10000 });
    expect(breakdown.netFaraid).toBe(0);
    const out = ids({ estate: 0, hasSpouse: true, sons: 1 }, breakdown);
    expect(out).toContain("net-zero");
    expect(out).not.toContain("estate-missing");
  });

  it("estate-missing (no breakdown, zero estate), and net-zero does NOT fire", () => {
    const out = ids({ estate: 0, hasSpouse: true, sons: 1 });
    expect(out).toContain("estate-missing");
    expect(out).not.toContain("net-zero");
  });

  it("high-debt", () => {
    const breakdown = computeNetEstate({ gross: 100000, debts: 60000 });
    expect(ids({ estate: breakdown.netFaraid, hasSpouse: true, sons: 1 }, breakdown)).toContain("high-debt");
  });

  it("many-siblings", () => {
    expect(ids({ fullBrothers: 4 })).toContain("many-siblings");
  });

  it("no-close-heirs", () => {
    expect(ids({ fullBrothers: 1 })).toContain("no-close-heirs");
  });

  it("daughters-only", () => {
    expect(ids({ hasSpouse: true, daughters: 1, father: true })).toContain("daughters-only");
  });

  it("awl-applied", () => {
    const out = ids({ deceasedGender: "female", hasSpouse: true, fullSisters: 2 });
    expect(out).toContain("awl-applied");
  });

  it("radd-applied", () => {
    expect(ids({ mother: true })).toContain("radd-applied");
  });
});

describe("detectRedFlags — behaviour", () => {
  it("a clean simple case (wife + son, positive estate, no breakdown) has no important/caution flags", () => {
    const input = { ...base, estate: 24000, hasSpouse: true, sons: 1 };
    const flags = detectRedFlags({ input, result: calculateFaraid(input) });
    expect(flags.filter((f) => f.severity !== "info")).toEqual([]);
  });

  it("sorts important -> caution -> info", () => {
    // wife only + capped bequest + harta sepencarian: important (wasiyyah),
    // caution (baitulmal residue), info (harta sepencarian).
    const breakdown = computeNetEstate({ gross: 30000, hartaSepencarian: true, wasiyyah: 20000 });
    expect(breakdown.wasiyyahCapped).toBe(true);
    expect(breakdown.netFaraid).toBeGreaterThan(0);
    const input = { ...base, estate: breakdown.netFaraid, hasSpouse: true };
    const flags = detectRedFlags({ input, result: calculateFaraid(input), breakdown });

    const rank = { important: 0, caution: 1, info: 2 } as const;
    for (let i = 1; i < flags.length; i++) {
      expect(rank[flags[i].severity]).toBeGreaterThanOrEqual(rank[flags[i - 1].severity]);
    }
    expect(flags.map((f) => f.severity)).toContain("important");
    expect(flags.map((f) => f.severity)).toContain("caution");
    expect(flags.map((f) => f.severity)).toContain("info");
    expect(flags[0].severity).toBe("important");
    expect(flags[flags.length - 1].severity).toBe("info");
  });
});
