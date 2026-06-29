import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";

// Minimal gated page — full estate-profile UI arrives in Task 7.
export default async function ProfilPage() {
  const session = await auth();
  if (!session?.user) redirect("/masuk");
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-xl font-bold text-emerald-800">Profil Pusaka</h1>
      <p className="mt-2 text-sm text-gray-600">
        Log masuk sebagai <strong>{session.user.email}</strong>. Borang profil &amp; senarai harta akan
        ditambah seterusnya.
      </p>
    </div>
  );
}
