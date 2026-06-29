import { getOrCreateProfile } from "./profile";
import { createCase } from "./cases";
import { calculateFaraid } from "../faraid/engine";
import type { FaraidInput } from "../faraid/types";

const MAX_COUNT = 50;
const MAX_ESTATE = 1_000_000_000_000;
const intField = (v: unknown) => Math.min(MAX_COUNT, Math.max(0, Math.floor(Number(v) || 0)));
const boolField = (v: unknown) => v === true;

/** Whitelist + clamp an untrusted funnel payload into a safe FaraidInput. */
export function sanitizeFunnelInput(raw: unknown): FaraidInput {
  const o = (raw ?? {}) as Record<string, unknown>;
  return {
    estate: Math.min(MAX_ESTATE, Math.max(0, Number(o.estate) || 0)),
    deceasedGender: o.deceasedGender === "female" ? "female" : "male",
    hasSpouse: boolField(o.hasSpouse),
    wivesCount: Math.min(4, Math.max(1, Math.floor(Number(o.wivesCount) || 1))),
    sons: intField(o.sons),
    daughters: intField(o.daughters),
    grandsons: intField(o.grandsons),
    granddaughters: intField(o.granddaughters),
    father: boolField(o.father),
    mother: boolField(o.mother),
    paternalGrandfather: boolField(o.paternalGrandfather),
    paternalGrandmother: boolField(o.paternalGrandmother),
    maternalGrandmother: boolField(o.maternalGrandmother),
    fullBrothers: intField(o.fullBrothers),
    fullSisters: intField(o.fullSisters),
    paternalBrothers: intField(o.paternalBrothers),
    paternalSisters: intField(o.paternalSisters),
    maternalSiblings: intField(o.maternalSiblings),
  };
}

/** Create the user's first profile + faraid case from a calculator funnel seed. */
export async function seedCaseFromFunnel(userId: string, raw: unknown): Promise<string> {
  const input = sanitizeFunnelInput(raw);
  const profile = await getOrCreateProfile(userId);
  const result = calculateFaraid(input);
  return createCase(profile.id, "Kes daripada kalkulator", input, result);
}
