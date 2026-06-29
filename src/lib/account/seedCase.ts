import { getOrCreateProfile } from "./profile";
import { createCase } from "./cases";
import { calculateFaraid } from "../faraid/engine";
import type { FaraidInput } from "../faraid/types";

/** Create the user's first profile + faraid case from a calculator funnel seed. */
export async function seedCaseFromFunnel(userId: string, input: FaraidInput): Promise<string> {
  const profile = await getOrCreateProfile(userId);
  const result = calculateFaraid(input);
  return createCase(profile.id, "Kes daripada kalkulator", input, result);
}
