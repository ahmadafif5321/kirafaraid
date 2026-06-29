import { randomUUID } from "node:crypto";
import { getPool } from "../db";
import { ensureAccountSchema } from "./schema";
import { encrypt, decrypt } from "../crypto";
import { computeNetEstate, type EstateBreakdown } from "../faraid/estate";
import type { Profile, ProfileFields, Asset, Heir } from "./types";

const enc = (v?: string | null) => (v ? encrypt(v) : null);
const dec = (v: string | null) => (v ? decrypt(v) : undefined);

// ---- Profile -------------------------------------------------------------

export async function getOrCreateProfile(userId: string): Promise<Profile> {
  await ensureAccountSchema();
  const pool = getPool();
  let r = await pool.query("SELECT * FROM estate_profiles WHERE user_id=$1 ORDER BY created_at LIMIT 1", [userId]);
  if (!r.rows[0]) {
    const id = randomUUID();
    await pool.query("INSERT INTO estate_profiles (id, user_id) VALUES ($1,$2)", [id, userId]);
    r = await pool.query("SELECT * FROM estate_profiles WHERE id=$1", [id]);
  }
  const p = r.rows[0];
  return {
    id: p.id,
    ownerName: dec(p.owner_name),
    ownerIc: dec(p.owner_ic),
    deceased: p.deceased,
    dateOfDeath: p.date_of_death,
    maritalStatus: p.marital_status ?? undefined,
    notes: dec(p.notes),
  };
}

export async function saveProfile(userId: string, fields: ProfileFields): Promise<void> {
  const p = await getOrCreateProfile(userId);
  await getPool().query(
    `UPDATE estate_profiles SET owner_name=$2, owner_ic=$3, deceased=$4,
       date_of_death=$5, marital_status=$6, notes=$7, updated_at=now() WHERE id=$1`,
    [p.id, enc(fields.ownerName), enc(fields.ownerIc), !!fields.deceased, fields.dateOfDeath || null, fields.maritalStatus || null, enc(fields.notes)],
  );
}

// ---- Assets --------------------------------------------------------------

export async function listAssets(profileId: string): Promise<Asset[]> {
  const r = await getPool().query("SELECT * FROM assets WHERE profile_id=$1 ORDER BY id", [profileId]);
  return r.rows.map((a) => ({
    id: a.id,
    kind: a.kind,
    label: a.label ?? undefined,
    value: Number(a.value),
    isJoint: a.is_joint,
    isLiability: a.is_liability,
    note: dec(a.note),
  }));
}

export async function addAsset(profileId: string, a: Asset): Promise<void> {
  await getPool().query(
    "INSERT INTO assets (profile_id, kind, label, value, is_joint, is_liability, note) VALUES ($1,$2,$3,$4,$5,$6,$7)",
    [profileId, a.kind, a.label || null, a.value || 0, !!a.isJoint, !!a.isLiability, enc(a.note)],
  );
}

export async function deleteAsset(profileId: string, id: number): Promise<void> {
  await getPool().query("DELETE FROM assets WHERE id=$1 AND profile_id=$2", [id, profileId]);
}

// ---- Heirs ---------------------------------------------------------------

export async function listHeirs(profileId: string): Promise<Heir[]> {
  const r = await getPool().query("SELECT * FROM heirs WHERE profile_id=$1 ORDER BY position, id", [profileId]);
  return r.rows.map((h) => ({ id: h.id, relation: h.relation, name: dec(h.name), position: h.position, note: dec(h.note) }));
}

export async function saveHeirs(profileId: string, heirs: Heir[]): Promise<void> {
  const pool = getPool();
  await pool.query("DELETE FROM heirs WHERE profile_id=$1", [profileId]);
  for (let i = 0; i < heirs.length; i++) {
    const h = heirs[i];
    await pool.query(
      "INSERT INTO heirs (profile_id, relation, name, position, note) VALUES ($1,$2,$3,$4,$5)",
      [profileId, h.relation, enc(h.name), h.position ?? i, enc(h.note)],
    );
  }
}

// ---- Net estate ----------------------------------------------------------

export async function netEstateBreakdown(profileId: string): Promise<EstateBreakdown> {
  const assets = await listAssets(profileId);
  const gross = assets.filter((a) => !a.isLiability).reduce((s, a) => s + a.value, 0);
  const debts = assets.filter((a) => a.isLiability).reduce((s, a) => s + a.value, 0);
  const joint = assets.filter((a) => a.isJoint && !a.isLiability).reduce((s, a) => s + a.value, 0);
  return computeNetEstate({
    gross,
    debts,
    hartaSepencarian: joint > 0,
    hartaSepencarianAmount: joint,
    spouseShareRatio: 0.5,
  });
}
