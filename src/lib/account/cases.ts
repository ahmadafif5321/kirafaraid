import { randomUUID } from "node:crypto";
import { getPool } from "../db";
import { ensureAccountSchema } from "./schema";
import { encrypt, decrypt } from "../crypto";
import type { FaraidInput, FaraidResult } from "../faraid/types";

export interface CaseRow {
  id: string;
  label: string;
  input: FaraidInput;
  result: FaraidResult;
  createdAt: string;
}

export async function createCase(
  profileId: string,
  label: string,
  input: FaraidInput,
  result: FaraidResult,
): Promise<string> {
  await ensureAccountSchema();
  const id = randomUUID();
  await getPool().query(
    "INSERT INTO faraid_cases (id, profile_id, label, input_json, result_json) VALUES ($1,$2,$3,$4,$5)",
    [id, profileId, label, encrypt(JSON.stringify(input)), JSON.stringify(result)],
  );
  return id;
}

export async function listCases(profileId: string): Promise<{ id: string; label: string; createdAt: string }[]> {
  const r = await getPool().query(
    "SELECT id, label, created_at FROM faraid_cases WHERE profile_id=$1 ORDER BY created_at DESC",
    [profileId],
  );
  return r.rows.map((x) => ({ id: x.id, label: x.label, createdAt: x.created_at }));
}

export async function getCase(profileId: string, caseId: string): Promise<CaseRow | null> {
  const r = await getPool().query("SELECT * FROM faraid_cases WHERE id=$1 AND profile_id=$2", [caseId, profileId]);
  const x = r.rows[0];
  if (!x) return null;
  return {
    id: x.id,
    label: x.label,
    input: JSON.parse(decrypt(x.input_json)),
    result: x.result_json,
    createdAt: x.created_at,
  };
}
