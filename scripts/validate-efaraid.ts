// Standalone e-Faraid cross-validation report.  Run: `npm run validate`
// Prints a per-case pass/fail table and exits 1 if any case diverges.

import { runValidation } from "../src/lib/faraid/validation/validate";

const results = runValidation();
const passed = results.filter((r) => r.pass).length;
const failed = results.length - passed;

const GREEN = "\x1b[32m";
const RED = "\x1b[31m";
const DIM = "\x1b[2m";
const BOLD = "\x1b[1m";
const RESET = "\x1b[0m";

console.log(`\n${BOLD}e-Faraid cross-validation${RESET} ${DIM}(${results.length} cases)${RESET}\n`);

for (const r of results) {
  const mark = r.pass ? `${GREEN}PASS${RESET}` : `${RED}FAIL${RESET}`;
  console.log(`  ${mark}  ${r.id}  ${DIM}${r.source}${RESET}`);
  for (const m of r.mismatches) {
    console.log(`        ${RED}↳ ${m.heir}: expected ${m.expected}, got ${m.got}${RESET}`);
  }
}

const colour = failed === 0 ? GREEN : RED;
console.log(`\n${colour}${BOLD}${passed}/${results.length} passed${RESET}` + (failed ? `${RED}, ${failed} failed${RESET}` : "") + "\n");

process.exit(failed === 0 ? 0 : 1);
