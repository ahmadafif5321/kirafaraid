import { describe, it, expect } from "vitest";
import { buildActionPlan, type ActionPlanContext } from "./actionPlan";
import type { FaraidInput, FaraidResult } from "../faraid/types";

const baseInput: FaraidInput = {
  estate: 240000,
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

const baseResult: FaraidResult = {
  shares: [],
  awlApplied: false,
  raddApplied: false,
  baseDenominator: 1,
  notes: [],
  estate: 240000,
};

const ctx = (o: Partial<ActionPlanContext> = {}): ActionPlanContext => ({
  input: baseInput,
  result: baseResult,
  breakdown: null,
  flagIds: [],
  hasAccount: false,
  ...o,
});

const EXPECTED_ORDER = [
  "semak-waris",
  "senarai-harta",
  "sahkan-dokumen",
  "bincang-keluarga",
  "semakan-profesional",
  "simpan-ringkasan",
];

describe("buildActionPlan", () => {
  it("returns all 6 items in order, with the first two important, for a plain case", () => {
    const items = buildActionPlan(ctx());
    expect(items.map((i) => i.id)).toEqual(EXPECTED_ORDER);
    expect(items[0].priority).toBe("important");
    expect(items[1].priority).toBe("important");
    for (const item of items.slice(2)) {
      expect(item.priority).toBe("normal");
    }
  });

  it("escalates semakan-profesional to important and sorts it into the important block", () => {
    const items = buildActionPlan(ctx({ flagIds: ["baitulmal", "net-zero"] }));
    const professional = items.find((i) => i.id === "semakan-profesional")!;
    expect(professional.priority).toBe("important");

    const importantIds = items.filter((i) => i.priority === "important").map((i) => i.id);
    const normalIds = items.filter((i) => i.priority === "normal").map((i) => i.id);
    expect(importantIds).toEqual(["semak-waris", "senarai-harta", "semakan-profesional"]);
    expect(normalIds).toEqual(["sahkan-dokumen", "bincang-keluarga", "simpan-ringkasan"]);
  });

  it("escalates semakan-profesional when awl or radd applied, without needing flags", () => {
    const awlItems = buildActionPlan(ctx({ result: { ...baseResult, awlApplied: true } }));
    expect(awlItems.find((i) => i.id === "semakan-profesional")!.priority).toBe("important");

    const raddItems = buildActionPlan(ctx({ result: { ...baseResult, raddApplied: true } }));
    expect(raddItems.find((i) => i.id === "semakan-profesional")!.priority).toBe("important");
  });

  it("escalates sahkan-dokumen when wasiyyah-capped or harta-sepencarian flags are present", () => {
    const capped = buildActionPlan(ctx({ flagIds: ["wasiyyah-capped"] }));
    expect(capped.find((i) => i.id === "sahkan-dokumen")!.priority).toBe("important");

    const sepencarian = buildActionPlan(ctx({ flagIds: ["harta-sepencarian"] }));
    expect(sepencarian.find((i) => i.id === "sahkan-dokumen")!.priority).toBe("important");
  });

  it("points CTAs at /daftar when there is no account", () => {
    const items = buildActionPlan(ctx({ hasAccount: false }));
    expect(items.find((i) => i.id === "bincang-keluarga")!.href).toBe("/daftar");
    expect(items.find((i) => i.id === "simpan-ringkasan")!.href).toBe("/daftar");
  });

  it("points CTAs at /dokumen when the user has an account", () => {
    const items = buildActionPlan(ctx({ hasAccount: true }));
    expect(items.find((i) => i.id === "bincang-keluarga")!.href).toBe("/dokumen");
    expect(items.find((i) => i.id === "simpan-ringkasan")!.href).toBe("/dokumen");
  });

  it("mentions Mod Malaysia for senarai-harta when there is no breakdown", () => {
    const items = buildActionPlan(ctx({ breakdown: null }));
    const item = items.find((i) => i.id === "senarai-harta")!;
    expect(item.bodyBm.toLowerCase()).toContain("mod malaysia");
  });

  it("has non-empty bm/en title and body for every item, and unique ids", () => {
    const items = buildActionPlan(ctx());
    const ids = new Set<string>();
    for (const item of items) {
      expect(item.titleBm.length).toBeGreaterThan(0);
      expect(item.titleEn.length).toBeGreaterThan(0);
      expect(item.bodyBm.length).toBeGreaterThan(0);
      expect(item.bodyEn.length).toBeGreaterThan(0);
      expect(ids.has(item.id)).toBe(false);
      ids.add(item.id);
    }
    expect(ids.size).toBe(6);
  });
});
