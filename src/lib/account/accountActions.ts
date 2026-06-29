"use server";
import { requireUser } from "../auth/guard";
import { deleteUser } from "./gdpr";
import { signOut } from "../auth/auth";

export async function deleteAccountAction(): Promise<void> {
  const user = await requireUser();
  await deleteUser(user.id);
  await signOut({ redirectTo: "/" });
}
