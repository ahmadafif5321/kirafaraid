import { auth } from "@/lib/auth/auth";
import { exportUserData } from "@/lib/account/gdpr";

export async function GET() {
  const session = await auth();
  const id = (session?.user as { id?: string } | undefined)?.id;
  if (!id) return new Response("Unauthorized", { status: 401 });
  const data = await exportUserData(id);
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": 'attachment; filename="kirafaraid-data-saya.json"',
      "Cache-Control": "no-store, private",
    },
  });
}
