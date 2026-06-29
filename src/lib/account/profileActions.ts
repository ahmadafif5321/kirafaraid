"use server";
import { revalidatePath } from "next/cache";
import { requireUser } from "../auth/guard";
import {
  getOrCreateProfile,
  saveProfile,
  addAsset,
  deleteAsset,
  listAssets,
  netEstateBreakdown,
  saveHeirs,
  listHeirs,
} from "./profile";
import type { ProfileFields, Asset, Heir } from "./types";

export async function loadProfileData() {
  const user = await requireUser();
  const profile = await getOrCreateProfile(user.id);
  const [assets, heirs, breakdown] = await Promise.all([
    listAssets(profile.id),
    listHeirs(profile.id),
    netEstateBreakdown(profile.id),
  ]);
  return { profile, assets, heirs, breakdown };
}

export async function saveProfileAction(fields: ProfileFields): Promise<void> {
  const u = await requireUser();
  await saveProfile(u.id, fields);
  revalidatePath("/profil");
}

export async function addAssetAction(asset: Asset): Promise<void> {
  const u = await requireUser();
  const p = await getOrCreateProfile(u.id);
  await addAsset(p.id, asset);
  revalidatePath("/profil");
}

export async function deleteAssetAction(id: number): Promise<void> {
  const u = await requireUser();
  const p = await getOrCreateProfile(u.id);
  await deleteAsset(p.id, id);
  revalidatePath("/profil");
}

export async function saveHeirsAction(heirs: Heir[]): Promise<void> {
  const u = await requireUser();
  const p = await getOrCreateProfile(u.id);
  await saveHeirs(p.id, heirs);
  revalidatePath("/profil");
}
