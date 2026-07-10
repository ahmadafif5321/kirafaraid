import { describe, it, expect } from "vitest";
import { encodeCase, decodeCase, type ShareCase } from "./shareCase";

const fullCase: ShareCase = {
  deceasedGender: "female",
  hasSpouse: true,
  wivesCount: 3,
  sons: 2,
  daughters: 4,
  grandsons: 1,
  granddaughters: 5,
  father: true,
  mother: true,
  paternalGrandfather: true,
  paternalGrandmother: true,
  maternalGrandmother: true,
  fullBrothers: 2,
  fullSisters: 3,
  paternalBrothers: 1,
  paternalSisters: 2,
  maternalSiblings: 4,
  estateRaw: 1234567.89,
  useMalaysiaFull: true,
  funeral: 5000,
  debts: 25000,
  hartaSepencarian: true,
  hartaSepencarianAmount: 300000,
  spouseShareRatio: 0.75,
  wasiyyah: 10000,
};

describe("encodeCase / decodeCase roundtrip", () => {
  it("preserves every field of a full Malaysia-mode case", () => {
    const encoded = encodeCase(fullCase);
    const decoded = decodeCase(encoded);
    expect(decoded).toEqual(fullCase);
  });
});

describe("decodeCase malformed inputs", () => {
  it("returns null for null, undefined and empty string", () => {
    expect(decodeCase(null)).toBeNull();
    expect(decodeCase(undefined)).toBeNull();
    expect(decodeCase("")).toBeNull();
  });

  it("returns null for garbage base64", () => {
    expect(decodeCase("!!!not-base64!!!")).toBeNull();
  });

  it("returns null for valid base64url that isn't JSON", () => {
    const notJson = Buffer.from("this is not json", "utf8")
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    expect(decodeCase(notJson)).toBeNull();
  });

  it("returns null for valid JSON with the wrong version", () => {
    const wrongVersion = Buffer.from(JSON.stringify({ v: 2, g: 0 }), "utf8")
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    expect(decodeCase(wrongVersion)).toBeNull();
  });

  it("safely ignores a __proto__ key payload without polluting the prototype", () => {
    const payload = `{"v":1,"__proto__":{"polluted":true}}`;
    const encoded = Buffer.from(payload, "utf8")
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    const decoded = decodeCase(encoded);
    expect(decoded).not.toBeNull();
    expect(Object.keys(decoded!).sort()).toEqual(
      Object.keys(fullCase).sort()
    );
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
});

describe("decodeCase hostile numbers", () => {
  const wire = (overrides: Record<string, unknown>) => {
    const base = {
      v: 1,
      g: 0,
      sp: 0,
      w: 1,
      so: 0,
      da: 0,
      gs: 0,
      gd: 0,
      fa: 0,
      mo: 0,
      pgf: 0,
      pgm: 0,
      mgm: 0,
      fb: 0,
      fs: 0,
      pb: 0,
      ps: 0,
      ms: 0,
      e: 0,
      mf: 0,
      fn: 0,
      de: 0,
      hs: 0,
      hsa: 0,
      ssr: 0.5,
      wa: 0,
    };
    return Buffer.from(JSON.stringify({ ...base, ...overrides }), "utf8")
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  };

  it("clamps negative heir counts to 0", () => {
    const decoded = decodeCase(wire({ so: -5, da: -100 }));
    expect(decoded).not.toBeNull();
    expect(decoded!.sons).toBe(0);
    expect(decoded!.daughters).toBe(0);
  });

  it("clamps huge heir counts to the field's max (20, wives 4)", () => {
    const decoded = decodeCase(wire({ so: 999999, w: 999999 }));
    expect(decoded).not.toBeNull();
    expect(decoded!.sons).toBe(20);
    expect(decoded!.wivesCount).toBe(4);
  });

  it("rejects NaN/Infinity money fields down to 0", () => {
    const decoded = decodeCase(
      wire({ e: NaN, fn: Infinity, de: -Infinity })
    );
    expect(decoded).not.toBeNull();
    expect(decoded!.estateRaw).toBe(0);
    expect(decoded!.funeral).toBe(0);
    expect(decoded!.debts).toBe(0);
  });

  it("rejects NaN/Infinity heir counts down to 0", () => {
    const decoded = decodeCase(wire({ so: NaN, da: Infinity }));
    expect(decoded).not.toBeNull();
    expect(decoded!.sons).toBe(0);
    expect(decoded!.daughters).toBe(0);
  });
});
