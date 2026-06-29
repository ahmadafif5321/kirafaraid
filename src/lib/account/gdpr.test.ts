import { describe, it, expect, beforeAll } from "vitest";
import { randomBytes, randomUUID } from "node:crypto";
beforeAll(() => {
  if (!process.env.ENCRYPTION_KEY) process.env.ENCRYPTION_KEY = randomBytes(32).toString("base64");
});
import { dbAvailable, getPool } from "../db";
import { encrypt } from "../crypto";
import { createUser } from "../auth/users";
import { exportUserData, deleteUser } from "./gdpr";

describe("gdpr export + delete", () => {
  it("exports decrypted data, then cascade-deletes the user", async () => {
    if (!(await dbAvailable())) {
      console.log("[skip] no database");
      return;
    }
    const u = await createUser({ email: `gdpr_${Date.now()}@example.com`, password: "password123", name: "Test Person" });
    await getPool().query(
      "INSERT INTO estate_profiles (id, user_id, owner_name) VALUES ($1,$2,$3)",
      [randomUUID(), u.id, encrypt("Si Mati Bin Fulan")],
    );

    const data = (await exportUserData(u.id)) as {
      user: { name: string };
      profiles: { owner_name: string }[];
    };
    expect(data.user.name).toBe("Test Person");
    expect(data.profiles[0].owner_name).toBe("Si Mati Bin Fulan");

    await deleteUser(u.id);
    const after = await getPool().query("SELECT 1 FROM users WHERE id=$1", [u.id]);
    expect(after.rowCount).toBe(0);
  });
});
