import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "./passwords";

describe("passwords", () => {
  it("verifies the correct password and rejects a wrong one", async () => {
    const h = await hashPassword("s3cret-pw");
    expect(h).not.toContain("s3cret-pw");
    expect(await verifyPassword("s3cret-pw", h)).toBe(true);
    expect(await verifyPassword("wrong", h)).toBe(false);
  });
});
