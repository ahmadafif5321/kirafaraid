import { requireUser } from "@/lib/auth/guard";
import DeleteAccountButton from "@/components/account/DeleteAccountButton";

export const metadata = { title: "Akaun — KiraFaraid" };

export default async function AkaunPage() {
  const user = await requireUser();
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-xl font-bold text-emerald-800">Akaun Saya</h1>
      <p className="mt-1 text-sm text-gray-600">{user.email}</p>

      <div className="mt-6 space-y-4">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-gray-800">Data Saya (PDPA)</h2>
          <p className="mt-1 text-sm text-gray-600">
            Muat turun semua data peribadi anda yang disimpan (dalam format JSON).
          </p>
          <a
            href="/api/akaun/export"
            className="mt-3 inline-block rounded-xl border border-emerald-600 px-4 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
          >
            Muat turun data saya
          </a>
        </div>

        <div className="rounded-2xl border border-red-100 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-gray-800">Padam Akaun</h2>
          <p className="mt-1 text-sm text-gray-600">
            Memadam akaun akan memadam semua profil, harta, waris dan dokumen anda secara kekal.
          </p>
          <div className="mt-3">
            <DeleteAccountButton />
          </div>
        </div>
      </div>
    </div>
  );
}
