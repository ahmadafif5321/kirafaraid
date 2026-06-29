import { describe, it, expect } from "vitest";
import { dbAvailable, getPool } from "../db";
import { ensureAccountSchema } from "./schema";

describe("account schema", () => {
  it("creates the estate_profiles table (idempotent)", async () => {
    if (!(await dbAvailable())) {
      console.log("[skip] no database available");
      return;
    }
    await ensureAccountSchema();
    await ensureAccountSchema(); // idempotent
    const r = await getPool().query("SELECT to_regclass('public.estate_profiles') AS t");
    expect(r.rows[0].t).toBe("estate_profiles");
  });
});
