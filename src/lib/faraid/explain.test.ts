import { describe, expect, it } from "vitest";
import { fractionText } from "./explain";
import type { Share } from "./types";

const share = (fraction: [number, number], basis: Share["basis"] = "fardh"): Share => ({
  key: "wife",
  count: 1,
  fraction,
  ratio: fraction[1] ? fraction[0] / fraction[1] : 0,
  amount: 0,
  amountEach: 0,
  reason: "spouse-with-descendant",
  basis,
});

describe("fractionText", () => {
  it("reduces engine fractions over the asl to lowest terms", () => {
    expect(fractionText(share([3, 24]))).toBe("1/8");
    expect(fractionText(share([4, 24]))).toBe("1/6");
    expect(fractionText(share([16, 24]))).toBe("2/3");
  });

  it("leaves irreducible fractions unchanged", () => {
    expect(fractionText(share([17, 120]))).toBe("17/120");
    expect(fractionText(share([17, 30]))).toBe("17/30");
    expect(fractionText(share([1, 8]))).toBe("1/8");
  });

  it("collapses whole numbers and zero", () => {
    expect(fractionText(share([24, 24]))).toBe("1");
    expect(fractionText(share([2, 1]))).toBe("2");
    expect(fractionText(share([0, 8]))).toBe("0");
  });

  it("renders baitulmal as an em dash", () => {
    expect(fractionText(share([1, 1], "baitulmal"))).toBe("—");
  });
});
