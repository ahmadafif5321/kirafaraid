import type { Metadata } from "next";
import Link from "next/link";
import GeometricDivider from "@/components/ui/GeometricDivider";
import TrustBadge from "@/components/ui/TrustBadge";

export const metadata: Metadata = {
  title: "Privasi — KiraFaraid",
  description:
    "Bagaimana KiraFaraid mengendalikan data anda: kiraan di peranti, penyulitan akaun pilihan, eksport dan pemadaman data, tiada analitik pihak ketiga.",
};

export default function PrivasiPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-[var(--kf-emerald-deep)] mb-2">Privasi</h1>
      <p className="text-sm text-[var(--kf-olive)] mb-6">Privacy</p>

      <div className="flex flex-wrap gap-2 mb-8">
        <TrustBadge label="Kiraan di peranti" />
        <TrustBadge label="AES-256-GCM" />
        <TrustBadge label="Tiada analitik pihak ketiga" />
      </div>

      <div className="space-y-6">
        <section className="kf-card">
          <h2 className="text-lg font-bold text-[var(--kf-emerald-deep)] mb-2">
            Kalkulator tanpa akaun
          </h2>
          <p className="text-slate-700 leading-relaxed mb-3">
            Jika anda menggunakan kalkulator tanpa mendaftar akaun, pengiraan faraid
            berlaku sepenuhnya di peranti (pelayar) anda. Nombor waris, nilai harta,
            dan keputusan tidak dihantar ke pelayan kami untuk pengiraan.
          </p>
          <p className="text-slate-500 text-sm leading-relaxed">
            If you use the calculator without an account, the faraid calculation runs
            entirely on your device (browser). Heir counts, estate value, and results
            are not sent to our servers in order to compute them.
          </p>
        </section>

        <section className="kf-card">
          <h2 className="text-lg font-bold text-[var(--kf-emerald-deep)] mb-2">
            Akaun pilihan
          </h2>
          <p className="text-slate-700 leading-relaxed mb-3">
            Jika anda memilih untuk mendaftar akaun bagi menyimpan profil harta pusaka,
            data peribadi seperti nama, nombor kad pengenalan (IC), dan nota disimpan
            dengan penyulitan AES-256-GCM sebelum dimasukkan ke pangkalan data — bukan
            dalam bentuk teks biasa, dan tidak diletakkan dalam URL.
          </p>
          <p className="text-slate-500 text-sm leading-relaxed">
            If you choose to register an account to save an estate profile, personal
            data such as names, IC numbers, and notes are encrypted with AES-256-GCM
            before being stored in the database — not in plain text, and never placed
            in a URL.
          </p>
        </section>

        <section className="kf-card">
          <h2 className="text-lg font-bold text-[var(--kf-emerald-deep)] mb-2">
            Eksport &amp; pemadaman data
          </h2>
          <p className="text-slate-700 leading-relaxed mb-3">
            Pemilik akaun boleh mengeksport semua data profil, aset, waris, dan kes
            faraid yang disimpan, serta memadam akaun mereka sepenuhnya pada bila-bila
            masa. Pemadaman akaun turut memadam semua rekod berkaitan.
          </p>
          <p className="text-slate-500 text-sm leading-relaxed">
            Account holders can export all stored profile, asset, heir, and faraid
            case data, and delete their account entirely at any time. Deleting an
            account also removes all related records.
          </p>
        </section>

        <section className="kf-card">
          <h2 className="text-lg font-bold text-[var(--kf-emerald-deep)] mb-2">
            Tiada analitik pihak ketiga
          </h2>
          <p className="text-slate-700 leading-relaxed mb-3">
            Kami tidak menggunakan perkhidmatan analitik pihak ketiga (seperti Google
            Analytics atau yang serupa) untuk menjejak penggunaan anda. Kalkulator ini
            ada satu ciri statistik dalaman yang <strong>pilihan sendiri (opt-in)</strong>
            : jika anda bersetuju secara jelas, komposisi waris dan julat kasar nilai
            harta (bukan nilai tepat, bukan nama) dikongsi tanpa nama untuk memaparkan
            statistik awam di halaman Statistik. Tiada butiran peribadi dikongsi dalam
            ciri ini.
          </p>
          <p className="text-slate-500 text-sm leading-relaxed">
            We do not use third-party analytics services (such as Google Analytics or
            similar) to track your usage. The calculator has one internal,{" "}
            <strong>opt-in</strong> statistics feature: if you explicitly agree, the
            heir composition and a coarse estate-value bucket (not the exact value, no
            names) are shared anonymously to power the public Statistics page. No
            personal details are shared as part of this feature.
          </p>
        </section>
      </div>

      <GeometricDivider />
      <p className="text-center text-xs text-slate-400 pb-4">
        Lihat juga:{" "}
        <Link href="/metodologi" className="underline underline-offset-2">
          Metodologi
        </Link>{" "}
        &bull;{" "}
        <Link href="/penafian" className="underline underline-offset-2">
          Penafian
        </Link>
      </p>
    </div>
  );
}
