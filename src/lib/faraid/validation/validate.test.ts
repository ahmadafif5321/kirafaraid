import { describe, it, expect } from "vitest";
import { GOLDEN } from "./golden";
import { validateCase } from "./validate";

// One vitest assertion per golden case — `npm test` fails if the engine ever
// diverges from a known e-Faraid answer.
describe("e-Faraid cross-validation", () => {
  for (const c of GOLDEN) {
    it(`${c.id} — ${c.source}`, () => {
      const r = validateCase(c);
      if (!r.pass) {
        console.log(`\n✗ ${c.id}`);
        for (const m of r.mismatches) console.log(`   ${m.heir}: expected ${m.expected}, got ${m.got}`);
      }
      expect(r.mismatches).toEqual([]);
    });
  }
});
