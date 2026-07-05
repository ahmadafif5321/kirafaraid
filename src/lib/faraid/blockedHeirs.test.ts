import { describe, it, expect } from "vitest";
import { calculateFaraid } from "./engine";
import { blockedHeirs } from "./blockedHeirs";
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

const run = (patch: Partial<FaraidInput>) => {
  const input = { ...base, ...patch };
  return { input, blocked: blockedHeirs(input, calculateFaraid(input)) };
};

describe("blockedHeirs", () => {
  it("(a) son blocks a full brother", () => {
    const { blocked } = run({ sons: 1, fullBrothers: 1 });
    const b = blocked.find((x) => x.key === "fullBrother");
    expect(b).toBeDefined();
    expect(b!.blockedBy).toContain("son");
    expect(b!.count).toBe(1);
    expect(b!.reasonBm).toMatch(/terhalang oleh/);
  });

  it("(b) father blocks the paternal grandfather", () => {
    const { blocked } = run({ father: true, paternalGrandfather: true });
    const b = blocked.find((x) => x.key === "grandfather");
    expect(b).toBeDefined();
    expect(b!.blockedBy).toEqual(["father"]);
  });

  it("(c) mother blocks both grandmothers", () => {
    const { blocked } = run({ mother: true, paternalGrandmother: true, maternalGrandmother: true });
    const b = blocked.find((x) => x.key === "grandmother");
    expect(b).toBeDefined();
    expect(b!.count).toBe(2);
    expect(b!.blockedBy).toEqual(["mother"]);
  });

  it("(d) son blocks a grandson through him", () => {
    const { blocked } = run({ sons: 1, grandsons: 1 });
    const b = blocked.find((x) => x.key === "grandson");
    expect(b).toBeDefined();
    expect(b!.blockedBy).toEqual(["son"]);
  });

  it("(e) a full brother is NOT blocked by a lone daughter (he takes asabah)", () => {
    const { input, blocked } = run({ daughters: 1, fullBrothers: 1 });
    const result = calculateFaraid(input);
    expect(result.shares.some((s) => s.key === "fullBrother")).toBe(true);
    expect(blocked.find((x) => x.key === "fullBrother")).toBeUndefined();
  });

  it("(f) heirs that receive a share are never listed as blocked", () => {
    const { input, blocked } = run({ hasSpouse: true, sons: 1 });
    const result = calculateFaraid(input);
    const shareKeys = new Set(result.shares.map((s) => s.key));
    for (const b of blocked) {
      expect(shareKeys.has(b.key)).toBe(false);
    }
    // wife + son both inherit, nothing entered is blocked here
    expect(blocked).toEqual([]);
  });

  it("father blocks maternal siblings and agnatic siblings together", () => {
    const { blocked } = run({ father: true, maternalSiblings: 2, fullBrothers: 1 });
    const mat = blocked.find((x) => x.key === "maternalSibling");
    const full = blocked.find((x) => x.key === "fullBrother");
    expect(mat?.blockedBy).toContain("father");
    expect(full?.blockedBy).toContain("father");
  });

  it("a full brother blocks paternal siblings (clean case, no son/father)", () => {
    const { input, blocked } = run({ fullBrothers: 1, paternalBrothers: 2, paternalSisters: 1 });
    const result = calculateFaraid(input);
    expect(result.shares.some((s) => s.key === "fullBrother")).toBe(true);
    const pb = blocked.find((x) => x.key === "paternalBrother");
    const ps = blocked.find((x) => x.key === "paternalSister");
    expect(pb?.blockedBy).toEqual(["fullBrother"]);
    expect(ps?.blockedBy).toEqual(["fullBrother"]);
  });

  it("paternal grandmother only is blocked by the father while the maternal one inherits", () => {
    const { input, blocked } = run({ father: true, paternalGrandmother: true, maternalGrandmother: true });
    const result = calculateFaraid(input);
    // maternal grandmother still inherits -> a grandmother share exists
    expect(result.shares.some((s) => s.key === "grandmother")).toBe(true);
    const b = blocked.find((x) => x.key === "grandmother");
    expect(b).toBeDefined();
    expect(b!.count).toBe(1);
    expect(b!.blockedBy).toEqual(["father"]);
  });

  it("returns nothing when no entered heir is blocked", () => {
    const { blocked } = run({ hasSpouse: true, daughters: 2, mother: true });
    expect(blocked).toEqual([]);
  });
});
