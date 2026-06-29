import type { NextRequest } from "next/server";
import { ESTATE_BUCKETS } from "@/lib/format";
import { dbAvailable, ensureSchema, getPool } from "@/lib/db";

// ------------------------------------------------------------------
// Whitelist of accepted heir keys (from HEIR_LABELS in explain.ts)
// ------------------------------------------------------------------
const VALID_HEIR_KEYS = new Set([
  "husband", "wife", "son", "daughter", "father", "mother",
  "grandfather", "grandmother", "grandson", "granddaughter",
  "fullBrother", "fullSister", "paternalBrother", "paternalSister",
  "maternalSibling", "baitulmal",
]);

// Share-reason keys are hyphen-separated lowercase tokens
const VALID_SHARE_KEY_RE = /^[a-z][a-z0-9-]*$/;

const VALID_ESTATE_BUCKETS = new Set<string>(ESTATE_BUCKETS);
const VALID_LANGS = new Set(["bm", "en"]);

// Exact set of accepted top-level fields — any extras are rejected (PII guard)
const ALLOWED_FIELDS = new Set([
  "heirs", "shareKeys", "estateBucket",
  "usedHartaSepencarian", "usedWasiyyah", "usedDebts",
  "awl", "radd", "lang",
]);

interface SubmitBody {
  heirs: { key: string; count: number }[];
  shareKeys: string[];
  estateBucket: string;
  usedHartaSepencarian: boolean;
  usedWasiyyah: boolean;
  usedDebts: boolean;
  awl: boolean;
  radd: boolean;
  lang: "bm" | "en";
}

function validate(body: unknown): body is SubmitBody {
  if (typeof body !== "object" || body === null || Array.isArray(body)) return false;
  const b = body as Record<string, unknown>;

  // Reject unknown / extra fields — prevents any free-text PII sneaking in
  if (Object.keys(b).some((k) => !ALLOWED_FIELDS.has(k))) return false;

  // heirs — only whitelisted heir-type keys, non-negative integer counts
  if (!Array.isArray(b.heirs)) return false;
  for (const h of b.heirs as unknown[]) {
    if (typeof h !== "object" || h === null) return false;
    const heir = h as Record<string, unknown>;
    if (!VALID_HEIR_KEYS.has(heir.key as string)) return false;
    if (
      typeof heir.count !== "number" ||
      !Number.isInteger(heir.count) ||
      heir.count < 0
    ) return false;
  }

  // shareKeys — structural tokens only, no free text
  if (!Array.isArray(b.shareKeys)) return false;
  for (const sk of b.shareKeys as unknown[]) {
    if (typeof sk !== "string" || !VALID_SHARE_KEY_RE.test(sk)) return false;
  }

  // Enum fields
  if (!VALID_ESTATE_BUCKETS.has(b.estateBucket as string)) return false;
  if (!VALID_LANGS.has(b.lang as string)) return false;

  // Booleans
  if (typeof b.usedHartaSepencarian !== "boolean") return false;
  if (typeof b.usedWasiyyah !== "boolean") return false;
  if (typeof b.usedDebts !== "boolean") return false;
  if (typeof b.awl !== "boolean") return false;
  if (typeof b.radd !== "boolean") return false;

  return true;
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "invalid json" }, { status: 400 });
  }

  if (!validate(body)) {
    return Response.json({ ok: false, error: "invalid payload" }, { status: 400 });
  }

  // Graceful degradation: if DB is down, acknowledge without storing
  if (!(await dbAvailable())) {
    return Response.json({ ok: false, stored: false });
  }

  try {
    await ensureSchema();
    await getPool().query(
      `INSERT INTO cases
         (heirs, share_keys, estate_bucket,
          used_harta_sepencarian, used_wasiyyah, used_debts,
          awl, radd, lang)
       VALUES ($1::jsonb, $2::text[], $3, $4, $5, $6, $7, $8, $9)`,
      [
        JSON.stringify(body.heirs),
        body.shareKeys,
        body.estateBucket,
        body.usedHartaSepencarian,
        body.usedWasiyyah,
        body.usedDebts,
        body.awl,
        body.radd,
        body.lang,
      ]
    );
    return Response.json({ ok: true, stored: true });
  } catch (err) {
    console.error("[submit] insert failed:", err instanceof Error ? err.message : err);
    return Response.json({ ok: false, stored: false });
  }
}
