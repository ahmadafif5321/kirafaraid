import type { NextRequest } from "next/server";
import { validatePledge } from "../../../../lib/sadaqah/calc";
import { ensureSadaqahSchema, insertPledge } from "../../../../lib/sadaqah/store";

// Whitelisted SadaqahPledge fields — any extras are stripped (PII guard)
const ALLOWED_PLEDGE_FIELDS = new Set([
  "amount", "category", "causeId", "recipient", "donorName", "note", "fromFaraid",
]);

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, errors: ["invalid json"] }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return Response.json({ ok: false, errors: ["invalid payload"] }, { status: 400 });
  }

  // Strip any fields outside the whitelist before passing to validatePledge
  const raw = body as Record<string, unknown>;
  const filtered: Record<string, unknown> = {};
  for (const key of ALLOWED_PLEDGE_FIELDS) {
    if (key in raw) filtered[key] = raw[key];
  }

  const result = validatePledge(filtered);
  if (!result.valid || !result.clean) {
    return Response.json({ ok: false, errors: result.errors }, { status: 400 });
  }

  await ensureSadaqahSchema();
  const stored = await insertPledge(result.clean);
  return Response.json({ ok: true, stored });
}
