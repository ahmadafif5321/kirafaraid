// KiraFaraid — blocked heirs (hijab) reporter.
//
// Reports heirs the user ENTERED who receive no share because a nearer heir
// excludes them. Only the deterministic, classically-certain hijab cases are
// surfaced — every candidate is cross-checked against result.shares, and any
// ambiguous combination (e.g. the Shafi'i al-jadd wal-ikhwah cases) is omitted
// rather than guessed. Blocking mirrors the rules in engine.ts.

import type { FaraidInput, FaraidResult } from "./types";
import { heirLabel, type Lang } from "./explain";

export interface BlockedHeir {
  /** Heir key, matching HEIR_LABELS, e.g. "fullBrother". */
  key: string;
  /** Entered count of the blocked heir. */
  count: number;
  reasonBm: string;
  reasonEn: string;
  /** Heir keys doing the blocking, e.g. ["son"]. */
  blockedBy: string[];
}

function blockerText(keys: string[], lang: Lang): string {
  const labels = keys.map((k) => heirLabel(k, lang).toLowerCase());
  if (lang === "bm") return labels.join(" dan ");
  return labels.map((l) => `the ${l}`).join(" and ");
}

export function blockedHeirs(input: FaraidInput, result: FaraidResult): BlockedHeir[] {
  const out: BlockedHeir[] = [];
  const reported = new Set<string>();
  const has = (key: string) => result.shares.some((s) => s.key === key);

  const push = (key: string, count: number, blockedBy: string[]) => {
    if (count <= 0 || blockedBy.length === 0 || reported.has(key)) return;
    reported.add(key);
    out.push({
      key,
      count,
      blockedBy,
      reasonBm: `${heirLabel(key, "bm")} tidak menerima bahagian kerana terhalang oleh ${blockerText(blockedBy, "bm")}.`,
      reasonEn: `${heirLabel(key, "en")} is blocked from inheriting by ${blockerText(blockedBy, "en")}.`,
    });
  };

  const sons = Math.max(0, input.sons || 0);
  const daughters = Math.max(0, input.daughters || 0);
  const grandsons = Math.max(0, input.grandsons || 0);
  const granddaughters = Math.max(0, input.granddaughters || 0);
  const father = !!input.father;
  const mother = !!input.mother;
  // The paternal grandfather only inherits in the absence of the father (engine.ts:55).
  const grandfatherActive = !father && !!input.paternalGrandfather;
  const anyDescendant = sons > 0 || daughters > 0 || grandsons > 0 || granddaughters > 0;

  // ---- Agnatic siblings: blocked by a male descendant, the father, or the
  // paternal grandfather. The grandfather is intentionally EXCLUDED here — with
  // no descendants he shares with siblings (al-jadd wal-ikhwah), so that case is
  // left to the engine and never reported as a certain block.
  const agnaticBlockers: string[] = [];
  if (sons > 0) agnaticBlockers.push("son");
  else if (grandsons > 0) agnaticBlockers.push("grandson"); // grandson is a male descendant only when no son
  if (father) agnaticBlockers.push("father");
  if (agnaticBlockers.length > 0) {
    const agnatic: [string, number][] = [
      ["fullBrother", input.fullBrothers || 0],
      ["fullSister", input.fullSisters || 0],
      ["paternalBrother", input.paternalBrothers || 0],
      ["paternalSister", input.paternalSisters || 0],
    ];
    for (const [key, count] of agnatic) {
      if (count > 0 && !has(key)) push(key, count, agnaticBlockers);
    }
  }

  // ---- Paternal grandfather: blocked by the father.
  if (input.paternalGrandfather && father && !has("grandfather")) {
    push("grandfather", 1, ["father"]);
  }

  // ---- Grandmothers: paternal blocked by mother OR father; maternal blocked by
  // mother (engine.ts:57-58). Both collapse into the single "grandmother" key.
  const paternalGmBlocked = !!input.paternalGrandmother && (father || mother);
  const maternalGmBlocked = !!input.maternalGrandmother && mother;
  const gmBlockedCount = (paternalGmBlocked ? 1 : 0) + (maternalGmBlocked ? 1 : 0);
  if (gmBlockedCount > 0) {
    const gmBlockers: string[] = [];
    if ((paternalGmBlocked && mother) || maternalGmBlocked) gmBlockers.push("mother");
    if (paternalGmBlocked && father) gmBlockers.push("father");
    push("grandmother", gmBlockedCount, gmBlockers);
  }

  // ---- Grandchildren through a son: blocked by the son (engine.ts:51-52).
  if (sons > 0) {
    if (grandsons > 0 && !has("grandson")) push("grandson", grandsons, ["son"]);
    if (granddaughters > 0 && !has("granddaughter")) push("granddaughter", granddaughters, ["son"]);
  }

  // ---- Maternal (uterine) siblings: blocked by any descendant, the father, or
  // the paternal grandfather (engine.ts:250).
  if ((input.maternalSiblings || 0) > 0 && !has("maternalSibling") && (anyDescendant || father || grandfatherActive)) {
    const blockers: string[] = [];
    if (sons > 0) blockers.push("son");
    if (daughters > 0) blockers.push("daughter");
    if (grandsons > 0 && sons === 0) blockers.push("grandson");
    if (granddaughters > 0 && sons === 0) blockers.push("granddaughter");
    if (father) blockers.push("father");
    if (grandfatherActive) blockers.push("grandfather");
    push("maternalSibling", input.maternalSiblings, blockers);
  }

  // ---- Paternal siblings: blocked by a full brother, but only when the full
  // brother is himself an active heir (has a share) — this cleanly separates the
  // full-brother block from the son/father block already reported above.
  if ((input.fullBrothers || 0) > 0 && has("fullBrother")) {
    if ((input.paternalBrothers || 0) > 0 && !has("paternalBrother")) {
      push("paternalBrother", input.paternalBrothers, ["fullBrother"]);
    }
    if ((input.paternalSisters || 0) > 0 && !has("paternalSister")) {
      push("paternalSister", input.paternalSisters, ["fullBrother"]);
    }
  }

  return out;
}
