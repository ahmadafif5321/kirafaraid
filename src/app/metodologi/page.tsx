import type { Metadata } from "next";
import Link from "next/link";
import GeometricDivider from "@/components/ui/GeometricDivider";
import TrustBadge from "@/components/ui/TrustBadge";

export const metadata: Metadata = {
  title: "Metodologi — KiraFaraid",
  description:
    "Bagaimana KiraFaraid mengira pembahagian faraid: mazhab Syafie, urutan Mod Malaysia, ujian automatik, dan had alat ini.",
};

export default function MetodologiPage() {
  return (
    <div className="kf-pattern-bg">
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-1">
        <h1 className="text-3xl font-bold text-[var(--kf-emerald-deep)] mb-2">
          Bagaimana KiraFaraid Mengira
        </h1>
        <p className="text-sm text-[var(--kf-olive)] mb-6">
          How KiraFaraid calculates
        </p>

        <div className="flex flex-wrap gap-2 mb-8">
          <TrustBadge label="Mazhab Syafie" />
          <TrustBadge label="Selaras e-Faraid JAKIM" />
          <TrustBadge label="147 ujian automatik" />
        </div>

        <div className="space-y-8">
          <section className="kf-card">
            <h2 className="text-lg font-bold text-[var(--kf-emerald-deep)] mb-2">
              1. Apa yang alat ini buat
            </h2>
            <p className="text-slate-700 leading-relaxed mb-3">
              KiraFaraid ialah kalkulator pembahagian harta pusaka Islam mengikut mazhab
              Syafie, diselaraskan dengan amalan e-Faraid Jabatan Kemajuan Islam Malaysia
              (JAKIM). Anda masukkan senarai waris yang hidup; alat ini mengira bahagian
              tetap (fardh), bahagian baki (asabah), dan — bila perlu — pelarasan{" "}
              <em>&apos;awl</em> (kekurangan harta berbanding tuntutan) atau{" "}
              <em>radd</em> (lebihan dipulangkan kepada waris fardh) atau baitulmal.
            </p>
            <p className="text-slate-500 text-sm leading-relaxed">
              KiraFaraid is an Islamic estate-distribution calculator following the
              Shafi&apos;i school, aligned with JAKIM&apos;s e-Faraid practice. You enter the
              surviving heirs; the engine works out fixed shares (fardh), residuary
              shares (asabah), and — where needed — &apos;awl (scaling down when claims
              exceed the estate), radd (returning surplus to fardh heirs), or baitulmal.
            </p>
          </section>

          <section className="kf-card">
            <h2 className="text-lg font-bold text-[var(--kf-emerald-deep)] mb-2">
              2. Apa yang alat ini TIDAK buat
            </h2>
            <p className="text-slate-700 leading-relaxed mb-3">
              Ini bukan fatwa, bukan nasihat undang-undang, dan bukan pengganti Mahkamah
              Syariah atau pejabat pusaka rasmi (Amanah Raya / pejabat tanah / pegawai
              faraid). Alat ini juga tidak menentukan status waris dalam situasi nadir
              seperti anak angkat atau anak tanpa nasab sah, waris yang murtad (keluar
              Islam), waris yang terlibat dalam pembunuhan pewaris, waris yang hilang
              atau belum dijumpai (mafqud), atau waris bukan Islam — semua ini
              memerlukan penentuan oleh pegawai agama atau Mahkamah Syariah sebelum
              kiraan sebenar boleh dibuat.
            </p>
            <p className="text-slate-500 text-sm leading-relaxed">
              This is not a fatwa, not legal advice, and not a substitute for the
              Syariah Court or an official estate office (Amanah Raya / land office /
              faraid officer). It also does not resolve rare situations such as adopted
              children or children without established lineage, an heir who has left
              Islam, an heir implicated in the deceased&apos;s death, a missing or
              unlocated heir, or a non-Muslim heir — these require a religious
              officer&apos;s or the Syariah Court&apos;s determination first.
            </p>
          </section>

          <section className="kf-card">
            <h2 className="text-lg font-bold text-[var(--kf-emerald-deep)] mb-2">
              3. Andaian kiraan (Mod Malaysia)
            </h2>
            <p className="text-slate-700 leading-relaxed mb-3">
              Bila Mod Malaysia dihidupkan, harta kasar diproses mengikut urutan ini
              sebelum faraid dikira: (1) belanja pengurusan jenazah, (2) hutang si mati,
              (3) bahagian harta sepencarian pasangan yang masih hidup (jika berkenaan —
              ini di luar faraid), (4) wasiat, dihadkan kepada 1/3 daripada baki, dan
              barulah (5) baki itu dibahagikan mengikut faraid.
            </p>
            <p className="text-slate-500 text-sm leading-relaxed">
              With Malaysia Mode enabled, the gross estate is processed in this order
              before faraid is calculated: (1) funeral expenses, (2) the deceased&apos;s
              debts, (3) the surviving spouse&apos;s share of jointly-acquired property
              where applicable (this sits outside faraid), (4) any bequest, capped at
              1/3 of what remains, and only then (5) is the remainder distributed under
              faraid.
            </p>
          </section>

          <section className="kf-card">
            <h2 className="text-lg font-bold text-[var(--kf-emerald-deep)] mb-2">
              4. Deterministik &amp; diuji
            </h2>
            <p className="text-slate-700 leading-relaxed mb-3">
              Input yang sama sentiasa memberikan keputusan yang sama — kiraan
              menggunakan pecahan integer yang tepat, bukan titik apungan (floating
              point), jadi ia sepadan dengan kiraan tangan. Enjin ini disokong oleh 147
              ujian automatik merangkumi kes klasik seperti &apos;awl, radd,
              Umariyyatayn, dan Akdariyya. Satu skrip berasingan (
              <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">
                scripts/validate-efaraid.ts
              </code>
              ) turut menyemak keputusan kalkulator ini terhadap contoh rasmi e-Faraid
              JAKIM.
            </p>
            <p className="text-slate-500 text-sm leading-relaxed">
              The same input always produces the same result — the engine uses exact
              integer fractions rather than floating-point math, so it matches
              hand-calculation. It is backed by 147 automated tests covering classic
              cases such as &apos;awl, radd, Umariyyatayn, and Akdariyya. A separate
              script cross-checks this calculator&apos;s output against official JAKIM
              e-Faraid worked examples.
            </p>
          </section>

          <section className="kf-card">
            <h2 className="text-lg font-bold text-[var(--kf-emerald-deep)] mb-2">
              5. Kenapa keputusan masih perlu disemak
            </h2>
            <p className="text-slate-700 leading-relaxed mb-3">
              Kalkulator ini hanya sebaik input yang anda berikan. Fakta keluarga
              sebenar boleh mengubah keputusan dengan ketara — contohnya status nasab
              anak, taraf agama waris, sama ada seseorang waris masih hidup atau boleh
              dijumpai, atau sama ada seseorang waris terhalang atas sebab syarak yang
              alat ini tidak diminta atau tidak dapat ketahui. Atas sebab ini, keputusan
              di sini adalah panduan awal — sahkan dengan pegawai faraid atau Mahkamah
              Syariah sebelum sebarang pembahagian rasmi.
            </p>
            <p className="text-slate-500 text-sm leading-relaxed">
              This calculator is only as good as the input you give it. Real family
              facts can materially change the result — for example a child&apos;s
              lineage status, an heir&apos;s religious status, whether an heir is alive
              or locatable, or a syarak-based bar this tool was not told about or
              cannot know. For that reason, treat results here as an initial guide —
              confirm with a faraid officer or the Syariah Court before any official
              distribution.
            </p>
          </section>

          <section className="kf-card">
            <h2 className="text-lg font-bold text-[var(--kf-emerald-deep)] mb-2">
              6. Privasi ringkas
            </h2>
            <p className="text-slate-700 leading-relaxed mb-3">
              Kiraan tanpa akaun berlaku sepenuhnya di peranti anda. Butiran penuh ada
              di halaman{" "}
              <Link href="/privasi" className="text-emerald-700 underline underline-offset-2">
                Privasi
              </Link>
              .
            </p>
            <p className="text-slate-500 text-sm leading-relaxed">
              Calculations without an account run entirely on your device. Full details
              are on the{" "}
              <Link href="/privasi" className="text-emerald-700 underline underline-offset-2">
                Privacy
              </Link>{" "}
              page.
            </p>
          </section>
        </div>

        <GeometricDivider />
        <p className="text-center text-xs text-slate-400 pb-4">
          Lihat juga:{" "}
          <Link href="/penafian" className="underline underline-offset-2">
            Penafian
          </Link>{" "}
          &bull;{" "}
          <Link href="/privasi" className="underline underline-offset-2">
            Privasi
          </Link>
        </p>
      </div>
    </div>
  );
}
