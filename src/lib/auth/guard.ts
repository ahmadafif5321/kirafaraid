import { redirect } from "next/navigation";
import { auth } from "./auth";

/** Require a logged-in user (server components / actions, Node runtime). */
export async function requireUser(): Promise<{ id: string; email: string }> {
  const session = await auth();
  const id = (session?.user as { id?: string } | undefined)?.id;
  if (!id) redirect("/masuk");
  return { id, email: session?.user?.email ?? "" };
}
