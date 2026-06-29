import { describe, it, expect } from "vitest";
import { HEIR_HELP } from "./heirHelp";

describe("HEIR_HELP", () => {
  it("covers the confusing terms with BM text containing an example", () => {
    for (const key of ["grandsons", "granddaughters", "maternalSiblings", "paternalGrandmother", "hartaSepencarian", "wasiyyah"]) {
      expect(HEIR_HELP[key], `missing help for ${key}`).toBeTruthy();
      expect(HEIR_HELP[key].bm.length).toBeGreaterThan(10);
    }
    expect(HEIR_HELP.grandsons.bm.toLowerCase()).toContain("contoh");
  });
});
