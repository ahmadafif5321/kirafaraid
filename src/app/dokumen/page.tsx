import Link from "next/link";
import { requireUser } from "@/lib/auth/guard";
import { getOrCreateProfile } from "@/lib/account/profile";
import { listCases } from "@/lib/account/cases";

export const metadata = { title: "Dokumen — KiraFaraid" };

export default async function DokumenPage() {
  const user = await requireUser();
  const profile = await getOrCreateProfile(user.id);
  const cases = await listCases(profile.id);

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-xl font-bold text-emerald-800">Dokumen Pusaka</h1>
      <p className="mt-1 text-sm text-gray-600">
        Jana Ringkasan Pembahagian Faraid daripada kes anda.
      </p>

      {cases.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 text-center text-sm text-gray-600">
          Belum ada kes faraid disimpan.{" "}
          <Link href="/kira" className="font-medium text-emerald-700 underline">
            Mula kira faraid
          </Link>{" "}
          dahulu.
        </div>
      ) : (
        <ul className="mt-6 space-y-2">
          {cases.map((c) => (
            <li key={c.id} className="flex items-center justify-between rounded-xl border border-gray-100 bg-white p-4">
              <span className="text-sm text-gray-700">{c.label || "Kes faraid"}</span>
              <Link
                href={`/dokumen/faraid/${c.id}`}
                className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Jana →
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
