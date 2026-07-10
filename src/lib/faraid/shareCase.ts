// Compact, versioned URL encoding of a wizard case so a computed result can be
// shared by link (/kira?kes=<base64url>). The wire format uses short keys and
// 0/1 for booleans to keep the query string short; decoding is defensive —
// anything malformed returns null so the caller can simply start fresh.

export interface ShareCase {
  deceasedGender: "male" | "female";
  hasSpouse: boolean;
  wivesCount: number;
  sons: number;
  daughters: number;
  grandsons: number;
  granddaughters: number;
  father: boolean;
  mother: boolean;
  paternalGrandfather: boolean;
  paternalGrandmother: boolean;
  maternalGrandmother: boolean;
  fullBrothers: number;
  fullSisters: number;
  paternalBrothers: number;
  paternalSisters: number;
  maternalSiblings: number;
  estateRaw: number;
  useMalaysiaFull: boolean;
  funeral: number;
  debts: number;
  hartaSepencarian: boolean;
  hartaSepencarianAmount: number;
  spouseShareRatio: number;
  wasiyyah: number;
}

const VERSION = 1;

// ── base64url helpers (work in browser and during SSR) ──
function toBase64Url(s: string): string {
  const b64 =
    typeof btoa === "function"
      ? btoa(s)
      : Buffer.from(s, "utf8").toString("base64");
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(s: string): string {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
  return typeof atob === "function"
    ? atob(b64)
    : Buffer.from(b64, "base64").toString("utf8");
}

// ── validation helpers ──
function int(v: unknown, max: number): number {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(max, Math.floor(n));
}

function money(v: unknown): number {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(n) || n < 0) return 0;
  return n;
}

function bool(v: unknown): boolean {
  return v === 1 || v === true;
}

/** Encode a case into a compact base64url string for a `kes` query param. */
export function encodeCase(c: ShareCase): string {
  const wire = {
    v: VERSION,
    g: c.deceasedGender === "female" ? 1 : 0,
    sp: c.hasSpouse ? 1 : 0,
    w: c.wivesCount,
    so: c.sons,
    da: c.daughters,
    gs: c.grandsons,
    gd: c.granddaughters,
    fa: c.father ? 1 : 0,
    mo: c.mother ? 1 : 0,
    pgf: c.paternalGrandfather ? 1 : 0,
    pgm: c.paternalGrandmother ? 1 : 0,
    mgm: c.maternalGrandmother ? 1 : 0,
    fb: c.fullBrothers,
    fs: c.fullSisters,
    pb: c.paternalBrothers,
    ps: c.paternalSisters,
    ms: c.maternalSiblings,
    e: c.estateRaw,
    mf: c.useMalaysiaFull ? 1 : 0,
    fn: c.funeral,
    de: c.debts,
    hs: c.hartaSepencarian ? 1 : 0,
    hsa: c.hartaSepencarianAmount,
    ssr: c.spouseShareRatio,
    wa: c.wasiyyah,
  };
  return toBase64Url(JSON.stringify(wire));
}

/**
 * Decode a `kes` param back into a case. Returns null on any malformed input
 * (bad base64, bad JSON, wrong/missing version) so callers can start fresh.
 */
export function decodeCase(param: string | null | undefined): ShareCase | null {
  if (!param) return null;
  try {
    const raw = JSON.parse(fromBase64Url(param)) as Record<string, unknown>;
    if (!raw || raw.v !== VERSION) return null;

    const ratio = Number(raw.ssr);
    const spouseShareRatio =
      Number.isFinite(ratio) && ratio >= 0 && ratio <= 1 ? ratio : 0.5;

    return {
      deceasedGender: raw.g === 1 ? "female" : "male",
      hasSpouse: bool(raw.sp),
      wivesCount: Math.min(4, Math.max(1, int(raw.w, 4) || 1)),
      sons: int(raw.so, 20),
      daughters: int(raw.da, 20),
      grandsons: int(raw.gs, 20),
      granddaughters: int(raw.gd, 20),
      father: bool(raw.fa),
      mother: bool(raw.mo),
      paternalGrandfather: bool(raw.pgf),
      paternalGrandmother: bool(raw.pgm),
      maternalGrandmother: bool(raw.mgm),
      fullBrothers: int(raw.fb, 20),
      fullSisters: int(raw.fs, 20),
      paternalBrothers: int(raw.pb, 20),
      paternalSisters: int(raw.ps, 20),
      maternalSiblings: int(raw.ms, 20),
      estateRaw: money(raw.e),
      useMalaysiaFull: bool(raw.mf),
      funeral: money(raw.fn),
      debts: money(raw.de),
      hartaSepencarian: bool(raw.hs),
      hartaSepencarianAmount: money(raw.hsa),
      spouseShareRatio,
      wasiyyah: money(raw.wa),
    };
  } catch {
    return null;
  }
}
