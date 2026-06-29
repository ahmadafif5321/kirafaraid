import Link from "next/link";
import { loadProfileData } from "@/lib/account/profileActions";
import ProfilEditor from "@/components/profile/ProfilEditor";

export default async function ProfilPage() {
  const data = await loadProfileData();
  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-teal-50">
      <div className="max-w-2xl mx-auto px-4 py-8 pb-16">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-emerald-800 tracking-tight">
            Profil Pusaka
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Urus maklumat si mati, senarai harta, dan waris untuk pengiraan
            faraid yang tepat.
          </p>
          <Link
            href="/dokumen"
            className="mt-3 inline-block text-sm font-medium text-emerald-700 hover:text-emerald-900 underline underline-offset-2"
          >
            Jana dokumen →
          </Link>
        </div>
        <ProfilEditor initial={data} />
      </div>
    </div>
  );
}
