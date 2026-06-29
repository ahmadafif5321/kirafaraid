// Right-to-access (export) and right-to-erasure (delete) for PDPA compliance.
import { getPool } from "../db";
import { ensureAccountSchema } from "./schema";
import { decrypt } from "../crypto";

const dec = (v: string | null) => (v ? decrypt(v) : null);

export async function exportUserData(userId: string): Promise<Record<string, unknown>> {
  await ensureAccountSchema();
  const pool = getPool();
  const user = (await pool.query("SELECT id, email, name, created_at FROM users WHERE id=$1", [userId])).rows[0];
  if (!user) return { user: null };
  const profiles = (await pool.query("SELECT * FROM estate_profiles WHERE user_id=$1", [userId])).rows;
  const out = [];
  for (const p of profiles) {
    const assets = (await pool.query("SELECT * FROM assets WHERE profile_id=$1 ORDER BY id", [p.id])).rows;
    const heirs = (await pool.query("SELECT * FROM heirs WHERE profile_id=$1 ORDER BY position", [p.id])).rows;
    const cases = (await pool.query("SELECT id, label, result_json, created_at FROM faraid_cases WHERE profile_id=$1", [p.id])).rows;
    out.push({
      ...p,
      owner_name: dec(p.owner_name),
      owner_ic: dec(p.owner_ic),
      notes: dec(p.notes),
      assets: assets.map((a) => ({ ...a, note: dec(a.note) })),
      heirs: heirs.map((h) => ({ ...h, name: dec(h.name), note: dec(h.note) })),
      cases,
    });
  }
  return { user: { ...user, name: dec(user.name) }, profiles: out };
}

export async function deleteUser(userId: string): Promise<void> {
  await ensureAccountSchema();
  // FK ON DELETE CASCADE removes profiles/assets/heirs/cases/documents.
  await getPool().query("DELETE FROM users WHERE id=$1", [userId]);
}
