import { describe, it, expect, beforeAll } from "vitest";
import { randomBytes } from "node:crypto";
beforeAll(() => {
  if (!process.env.ENCRYPTION_KEY) process.env.ENCRYPTION_KEY = randomBytes(32).toString("base64");
});
import { dbAvailable } from "../db";
import { createUser } from "../auth/users";
import { getOrCreateProfile, addAsset, netEstateBreakdown, saveHeirs, listHeirs } from "./profile";

describe("estate profile store", () => {
  it("computes net estate with harta sepencarian and round-trips heir names", async () => {
    if (!(await dbAvailable())) {
      console.log("[skip] no database");
      return;
    }
    const u = await createUser({ email: `prof_${Date.now()}@example.com`, password: "password123" });
    const profile = await getOrCreateProfile(u.id);

    await addAsset(profile.id, { kind: "hartanah", label: "Rumah", value: 80000, isJoint: true });
    await addAsset(profile.id, { kind: "tunai", label: "Simpanan", value: 20000 });

    const breakdown = await netEstateBreakdown(profile.id);
    // spouse takes 50% of the 80k joint asset (40k), leaving 60k for faraid.
    expect(breakdown.hartaSepencarianSpouse).toBe(40000);
    expect(breakdown.netFaraid).toBe(60000);

    await saveHeirs(profile.id, [
      { relation: "son", name: "Ahmad" },
      { relation: "son", name: "Bakar" },
    ]);
    const heirs = await listHeirs(profile.id);
    expect(heirs.map((h) => h.name)).toEqual(["Ahmad", "Bakar"]);
    expect(heirs.every((h) => h.relation === "son")).toBe(true);
  });
});
