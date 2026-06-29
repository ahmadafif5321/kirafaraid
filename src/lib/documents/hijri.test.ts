import { describe, it, expect } from "vitest";
import { toHijri } from "./hijri";

describe("toHijri", () => {
  it("returns a plausible Hijri date ending in ' H'", () => {
    const s = toHijri(new Date("2026-06-29T00:00:00"));
    expect(s).toMatch(/ H$/);
    const year = parseInt(s.match(/(\d{4}) H$/)![1], 10);
    expect(year).toBeGreaterThanOrEqual(1447);
    expect(year).toBeLessThanOrEqual(1448);
  });

  it("uses a known BM month name", () => {
    const s = toHijri(new Date("2024-03-11T00:00:00")); // ~1 Ramadan 1445
    expect(s).toContain("Ramadan");
  });
});
