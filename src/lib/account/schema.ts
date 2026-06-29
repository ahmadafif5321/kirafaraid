// Postgres schema for accounts + estate profiles. Idempotent; ciphertext columns
// are plain `text` (the app encrypts before writing). FK ON DELETE CASCADE so a
// user deletion (right to erasure) removes all their data.
import { getPool } from "../db";

let ensured = false;

export async function ensureAccountSchema(): Promise<void> {
  if (ensured) return;
  const pool = getPool();
  await pool.query(`
    CREATE EXTENSION IF NOT EXISTS citext;

    CREATE TABLE IF NOT EXISTS users (
      id text PRIMARY KEY,
      email citext UNIQUE NOT NULL,
      password_hash text,
      name text,
      image text,
      created_at timestamptz DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS accounts (
      id serial PRIMARY KEY,
      user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      provider text NOT NULL,
      provider_account_id text NOT NULL,
      UNIQUE (provider, provider_account_id)
    );

    CREATE TABLE IF NOT EXISTS estate_profiles (
      id text PRIMARY KEY,
      user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      owner_name text,
      owner_ic text,
      deceased boolean DEFAULT false,
      date_of_death date,
      marital_status text,
      notes text,
      created_at timestamptz DEFAULT now(),
      updated_at timestamptz DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS assets (
      id serial PRIMARY KEY,
      profile_id text NOT NULL REFERENCES estate_profiles(id) ON DELETE CASCADE,
      kind text NOT NULL,
      label text,
      value numeric NOT NULL DEFAULT 0,
      is_joint boolean DEFAULT false,
      is_liability boolean DEFAULT false,
      note text,
      created_at timestamptz DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS heirs (
      id serial PRIMARY KEY,
      profile_id text NOT NULL REFERENCES estate_profiles(id) ON DELETE CASCADE,
      relation text NOT NULL,
      name text,
      position int DEFAULT 0,
      note text
    );

    CREATE TABLE IF NOT EXISTS faraid_cases (
      id text PRIMARY KEY,
      profile_id text NOT NULL REFERENCES estate_profiles(id) ON DELETE CASCADE,
      label text,
      input_json text,
      result_json jsonb,
      created_at timestamptz DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS documents (
      id text PRIMARY KEY,
      profile_id text NOT NULL REFERENCES estate_profiles(id) ON DELETE CASCADE,
      kind text NOT NULL,
      title text,
      payload_json text,
      created_at timestamptz DEFAULT now()
    );
  `);
  ensured = true;
}
