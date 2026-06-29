import { describe, it, expect } from "vitest";
import { suggestSadaqah, donorLabel, validatePledge, summarise } from "./calc";

describe("Sadaqah helpers", () => {
  it("suggests percentage amounts of a base", () => {
    const s = suggestSadaqah(10000);
    expect(s).toEqual([
      { percent: 1, amount: 100 },
      { percent: 2.5, amount: 250 },
      { percent: 5, amount: 500 },
      { percent: 10, amount: 1000 },
    ]);
  });

  it("clamps a negative base to zero", () => {
    expect(suggestSadaqah(-50).every((x) => x.amount === 0)).toBe(true);
  });

  it("labels a blank donor as Hamba Allah", () => {
    expect(donorLabel("")).toBe("Hamba Allah");
    expect(donorLabel("   ")).toBe("Hamba Allah");
    expect(donorLabel("Ahmad")).toBe("Ahmad");
  });

  it("rejects invalid pledges", () => {
    expect(validatePledge({ amount: 0, category: "masjid" }).valid).toBe(false);
    expect(validatePledge({ amount: 100, category: "bogus" as never }).valid).toBe(false);
    expect(validatePledge({ amount: -5, category: "masjid" }).valid).toBe(false);
  });

  it("accepts and normalises a valid pledge", () => {
    const r = validatePledge({ amount: 250.5, category: "anak-yatim", donorName: "  Siti  ", note: "x".repeat(500) });
    expect(r.valid).toBe(true);
    expect(r.clean?.amount).toBe(250.5);
    expect(r.clean?.donorName).toBe("Siti");
    expect(r.clean?.note?.length).toBe(280);
  });

  it("summarises pledges by category", () => {
    const stats = summarise([
      { category: "masjid", amount: 100 },
      { category: "masjid", amount: 50 },
      { category: "wakaf", amount: 200 },
    ]);
    expect(stats.totalPledges).toBe(3);
    expect(stats.totalAmount).toBe(350);
    expect(stats.byCategory[0]).toEqual({ category: "wakaf", count: 1, amount: 200 });
    expect(stats.byCategory.find((c) => c.category === "masjid")).toEqual({ category: "masjid", count: 2, amount: 150 });
  });
});
