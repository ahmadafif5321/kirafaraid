import type { Metadata } from "next";
import Link from "next/link";
import GeometricDivider from "@/components/ui/GeometricDivider";

export const metadata: Metadata = {
  title: "Penafian — KiraFaraid",
  description:
    "KiraFaraid ialah panduan awal sahaja, bukan nasihat undang-undang atau fatwa. Untuk pembahagian rasmi, rujuk Mahkamah Syariah atau pejabat pusaka.",
};

export default function PenafianPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-[var(--kf-emerald-deep)] mb-2">Penafian</h1>
      <p className="text-sm text-[var(--kf-olive)] mb-8">Disclaimer</p>

      <div className="space-y-6">
        <section className="kf-card">
          <p className="text-slate-700 leading-relaxed mb-3">
            KiraFaraid ialah alat pengiraan untuk panduan awal sahaja. Ia{" "}
            <strong>bukan</strong> nasihat undang-undang, <strong>bukan</strong> fatwa,
            dan <strong>bukan</strong> pengganti khidmat rasmi Mahkamah Syariah, Amanah
            Raya, pejabat tanah, atau pegawai faraid berlesen.
          </p>
          <p className="text-slate-500 text-sm leading-relaxed">
            KiraFaraid is a calculation tool for initial guidance only. It is{" "}
            <strong>not</strong> legal advice, <strong>not</strong> a fatwa, and{" "}
            <strong>not</strong> a substitute for the official services of the Syariah
            Court, Amanah Raya, a land office, or a licensed faraid officer.
          </p>
        </section>

        <section className="kf-card">
          <p className="text-slate-700 leading-relaxed mb-3">
            Tiada jaminan diberikan bahawa keputusan yang dipaparkan akan sepadan dengan
            keputusan rasmi untuk kes tertentu anda. Kes sebenar boleh melibatkan
            fakta, dokumen, atau pertimbangan syarak yang tidak dikendalikan oleh alat
            ini. KiraFaraid tidak disijilkan atau diluluskan secara rasmi oleh
            mana-mana badan kerajaan atau agama.
          </p>
          <p className="text-slate-500 text-sm leading-relaxed">
            No guarantee is given that the results shown will match the official
            outcome for your specific case. Real cases may involve facts, documents, or
            syarak considerations this tool does not handle. KiraFaraid is not
            certified or officially approved by any government or religious body.
          </p>
        </section>

        <section className="kf-card">
          <p className="text-slate-700 leading-relaxed mb-3">
            Untuk pembahagian harta pusaka rasmi, sila rujuk Mahkamah Syariah, Amanah
            Raya Berhad, pejabat tanah/pejabat pusaka negeri, atau pegawai faraid yang
            berkelayakan. Pengguna bertanggungjawab untuk mengesahkan sendiri semua
            maklumat yang dimasukkan dan keputusan yang diperoleh sebelum bertindak
            atasnya.
          </p>
          <p className="text-slate-500 text-sm leading-relaxed">
            For official estate distribution, please consult the Syariah Court, Amanah
            Raya Berhad, a state land/estate office, or a qualified faraid officer.
            Users are responsible for independently verifying all information entered
            and any results obtained before acting on them.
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
        <Link href="/privasi" className="underline underline-offset-2">
          Privasi
        </Link>
      </p>
    </div>
  );
}
