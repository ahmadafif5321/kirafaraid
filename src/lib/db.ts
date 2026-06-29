// Database layer — pg Pool singleton with graceful degradation.
// All exported functions catch their own errors and never throw to callers.
import { Pool } from "pg";

// ------------------------------------------------------------------
// Singleton pool (survive hot-reload in Next.js dev mode via globalThis)
// ------------------------------------------------------------------
declare global {
  // eslint-disable-next-line no-var
  var __pgPool: Pool | undefined;
}

export function getPool(): Pool {
  if (!global.__pgPool) {
    global.__pgPool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
  }
  return global.__pgPool;
}

// ------------------------------------------------------------------
// Availability probe — callers use this before any write; never throws
// ------------------------------------------------------------------
export async function dbAvailable(): Promise<boolean> {
  try {
    const client = await getPool().connect();
    client.release();
    return true;
  } catch (err) {
    console.error("[db] unavailable:", err instanceof Error ? err.message : err);
    return false;
  }
}

// ------------------------------------------------------------------
// Schema bootstrap — idempotent, called lazily before first insert
// ------------------------------------------------------------------
let schemaEnsured = false;

export async function ensureSchema(): Promise<void> {
  if (schemaEnsured) return;
  try {
    await getPool().query(`
      CREATE TABLE IF NOT EXISTS cases (
        id                     serial primary key,
        created_at             timestamptz default now(),
        heirs                  jsonb    not null,
        share_keys             text[]   not null,
        estate_bucket          text     not null,
        used_harta_sepencarian boolean,
        used_wasiyyah          boolean,
        used_debts             boolean,
        awl                    boolean,
        radd                   boolean,
        lang                   text
      )
    `);
    schemaEnsured = true;
  } catch (err) {
    console.error("[db] ensureSchema failed:", err instanceof Error ? err.message : err);
  }
}

// ------------------------------------------------------------------
// Aggregated stats (shared by /api/stats and /statistik page)
// ------------------------------------------------------------------
export interface StatsResult {
  totalCases: number;
  byBucket: { bucket: string; count: number }[];
  topCombos: { combo: string; count: number }[];
  featureUsage: {
    hartaSepencarian: number;
    wasiyyah: number;
    awl: number;
    radd: number;
  };
}

const EMPTY_STATS: StatsResult = {
  totalCases: 0,
  byBucket: [],
  topCombos: [],
  featureUsage: { hartaSepencarian: 0, wasiyyah: 0, awl: 0, radd: 0 },
};

export async function getStats(): Promise<StatsResult> {
  try {
    const pool = getPool();

    const [totalRes, bucketRes, comboRes, featureRes] = await Promise.all([
      pool.query<{ count: string }>(
        "SELECT COUNT(*) AS count FROM cases"
      ),

      pool.query<{ estate_bucket: string; count: string }>(
        `SELECT estate_bucket, COUNT(*) AS count
         FROM cases
         GROUP BY estate_bucket
         ORDER BY count DESC`
      ),

      // Derive combo by sorting the heir keys stored in the JSONB array
      pool.query<{ combo: string; count: string }>(`
        SELECT
          COALESCE(
            array_to_string(
              ARRAY(
                SELECT elem->>'key'
                FROM jsonb_array_elements(heirs) AS elem
                ORDER BY elem->>'key'
              ),
              '+'
            ),
            ''
          ) AS combo,
          COUNT(*) AS count
        FROM cases
        GROUP BY combo
        ORDER BY count DESC
        LIMIT 8
      `),

      pool.query<{ harta: string; wasiyyah: string; awl: string; radd: string }>(`
        SELECT
          COUNT(*) FILTER (WHERE used_harta_sepencarian) AS harta,
          COUNT(*) FILTER (WHERE used_wasiyyah)          AS wasiyyah,
          COUNT(*) FILTER (WHERE awl)                    AS awl,
          COUNT(*) FILTER (WHERE radd)                   AS radd
        FROM cases
      `),
    ]);

    const f = featureRes.rows[0];

    return {
      totalCases: parseInt(totalRes.rows[0]?.count ?? "0", 10),
      byBucket: bucketRes.rows.map((r) => ({
        bucket: r.estate_bucket,
        count: parseInt(r.count, 10),
      })),
      topCombos: comboRes.rows
        .filter((r) => r.combo !== "")
        .map((r) => ({
          combo: r.combo,
          count: parseInt(r.count, 10),
        })),
      featureUsage: {
        hartaSepencarian: parseInt(f?.harta ?? "0", 10) || 0,
        wasiyyah: parseInt(f?.wasiyyah ?? "0", 10) || 0,
        awl: parseInt(f?.awl ?? "0", 10) || 0,
        radd: parseInt(f?.radd ?? "0", 10) || 0,
      },
    };
  } catch (err) {
    console.error("[db] getStats failed:", err instanceof Error ? err.message : err);
    return EMPTY_STATS;
  }
}

// ------------------------------------------------------------------
// Per-day submission counts — used by admin page
// ------------------------------------------------------------------
export interface DailyCount {
  day: string; // "YYYY-MM-DD" in Asia/Kuala_Lumpur
  count: number;
}

export async function getRecentCounts(days = 7): Promise<DailyCount[]> {
  try {
    const res = await getPool().query<{ day: string; count: string }>(`
      SELECT
        (DATE(created_at AT TIME ZONE 'Asia/Kuala_Lumpur'))::text AS day,
        COUNT(*) AS count
      FROM cases
      WHERE created_at >= NOW() - ($1::integer * INTERVAL '1 day')
      GROUP BY day
      ORDER BY day DESC
    `, [days]);
    return res.rows.map((r) => ({ day: r.day, count: parseInt(r.count, 10) }));
  } catch (err) {
    console.error("[db] getRecentCounts failed:", err instanceof Error ? err.message : err);
    return [];
  }
}
