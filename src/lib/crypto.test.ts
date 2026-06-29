import { describe, it, expect, beforeAll } from "vitest";
import { randomBytes } from "node:crypto";
beforeAll(() => {
  process.env.ENCRYPTION_KEY = randomBytes(32).toString("base64");
});
import { encrypt, decrypt } from "./crypto";

describe("crypto", () => {
  it("round-trips text", () => {
    const t = encrypt("900101-10-5523");
    expect(t).not.toContain("900101");
    expect(decrypt(t)).toBe("900101-10-5523");
  });
  it("handles empty", () => {
    expect(encrypt("")).toBe("");
    expect(decrypt("")).toBe("");
  });
  it("produces different ciphertext each call (random IV)", () => {
    expect(encrypt("x")).not.toBe(encrypt("x"));
  });
});
