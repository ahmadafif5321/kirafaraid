// KiraFaraid — Sadaqah data layer.
// Follows db.ts graceful-degradation style: every DB call is wrapped so
// a missing/down Postgres never throws to a page or route handler.
import { getPool } from "../db";
import type { SadaqahCategory, SadaqahPledge, SadaqahStats } from "./types";

// ------------------------------------------------------------------
// Schema bootstrap — idempotent, run at most once per process
// ------------------------------------------------------------------
let sadaqahSchemaEnsured = false;

export async function ensureSadaqahSchema(): Promise<void> {
  if (sadaqahSchemaEnsured) return;
  try {
    await getPool().query(`
      CREATE TABLE IF NOT EXISTS sadaqah_pledges (
        id          serial primary key,
        created_at  timestamptz default now(),
        amount      numeric not null,
        category    text not null,
        cause_id    text,
        recipient   text,
        donor_name  text,
        note        text,
        from_faraid boolean default false
      )
    `);
    sadaqahSchemaEnsured = true;
  } catch (err) {
    console.error("[sadaqah] ensureSadaqahSchema failed:", err instanceof Error ? err.message : err);
  }
}

// ------------------------------------------------------------------
// Insert a validated pledge — returns false (never throws) on any error
// ------------------------------------------------------------------
export async function insertPledge(clean: SadaqahPledge): Promise<boolean> {
  try {
    await getPool().query(
      `INSERT INTO sadaqah_pledges
         (amount, category, cause_id, recipient, donor_name, note, from_faraid)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        clean.amount,
        clean.category,
        clean.causeId ?? null,
        clean.recipient ?? null,
        clean.donorName ?? null,
        clean.note ?? null,
        clean.fromFaraid ?? false,
      ]
    );
    return true;
  } catch (err) {
    console.error("[sadaqah] insertPledge failed:", err instanceof Error ? err.message : err);
    return false;
  }
}

// ------------------------------------------------------------------
// Aggregated stats
// ------------------------------------------------------------------
const EMPTY_SADAQAH_STATS: SadaqahStats = {
  totalPledges: 0,
  totalAmount: 0,
  byCategory: [],
};

export async function getSadaqahStats(): Promise<SadaqahStats> {
  try {
    const pool = getPool();
    const [totalRes, byCatRes] = await Promise.all([
      pool.query<{ count: string; total: string }>(
        "SELECT COUNT(*) AS count, COALESCE(SUM(amount), 0) AS total FROM sadaqah_pledges"
      ),
      pool.query<{ category: string; count: string; amount: string }>(`
        SELECT category, COUNT(*) AS count, COALESCE(SUM(amount), 0) AS amount
        FROM sadaqah_pledges
        GROUP BY category
        ORDER BY SUM(amount) DESC
      `),
    ]);

    const t = totalRes.rows[0];
    return {
      totalPledges: parseInt(t?.count ?? "0", 10),
      totalAmount: parseFloat(t?.total ?? "0"),
      byCategory: byCatRes.rows.map((r) => ({
        category: r.category as SadaqahCategory,
        count: parseInt(r.count, 10),
        amount: parseFloat(r.amount),
      })),
    };
  } catch (err) {
    console.error("[sadaqah] getSadaqahStats failed:", err instanceof Error ? err.message : err);
    return EMPTY_SADAQAH_STATS;
  }
}

// ------------------------------------------------------------------
// Recent pledges — most recent first; [] on any error
// ------------------------------------------------------------------
export async function getRecentPledges(limit = 10): Promise<{
  donorName: string | null;
  category: string;
  amount: number;
  recipient: string | null;
  causeId: string | null;
  createdAt: string;
}[]> {
  try {
    const res = await getPool().query<{
      donor_name: string | null;
      category: string;
      amount: string;
      recipient: string | null;
      cause_id: string | null;
      created_at: Date;
    }>(
      `SELECT donor_name, category, amount, recipient, cause_id, created_at
       FROM sadaqah_pledges
       ORDER BY created_at DESC
       LIMIT $1`,
      [limit]
    );
    return res.rows.map((r) => ({
      donorName: r.donor_name,
      category: r.category,
      amount: parseFloat(r.amount),
      recipient: r.recipient,
      causeId: r.cause_id,
      createdAt: r.created_at.toISOString(),
    }));
  } catch (err) {
    console.error("[sadaqah] getRecentPledges failed:", err instanceof Error ? err.message : err);
    return [];
  }
}
