import { randomUUID } from "node:crypto";
import { getPool } from "../db";
import { ensureAccountSchema } from "../account/schema";
import { encrypt, decrypt } from "../crypto";
import { hashPassword } from "./passwords";

export interface UserRow {
  id: string;
  email: string;
  passwordHash: string | null;
  name: string | null;
}

export async function createUser(input: {
  email: string;
  password?: string;
  name?: string;
}): Promise<UserRow> {
  await ensureAccountSchema();
  const id = randomUUID();
  const email = input.email.trim().toLowerCase();
  const passwordHash = input.password ? await hashPassword(input.password) : null;
  const nameEnc = input.name ? encrypt(input.name) : null;
  await getPool().query(
    "INSERT INTO users (id, email, password_hash, name) VALUES ($1,$2,$3,$4)",
    [id, email, passwordHash, nameEnc],
  );
  return { id, email, passwordHash, name: input.name ?? null };
}

export async function findUserByEmail(email: string): Promise<UserRow | null> {
  await ensureAccountSchema();
  const r = await getPool().query(
    "SELECT id, email, password_hash, name FROM users WHERE email=$1",
    [email.trim().toLowerCase()],
  );
  const row = r.rows[0];
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.password_hash,
    name: row.name ? decrypt(row.name) : null,
  };
}

export async function emailExists(email: string): Promise<boolean> {
  return (await findUserByEmail(email)) !== null;
}
