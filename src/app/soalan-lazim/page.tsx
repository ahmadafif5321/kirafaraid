import type { Metadata } from "next";
import Link from "next/link";
import GeometricDivider from "@/components/ui/GeometricDivider";
import TrustBadge from "@/components/ui/TrustBadge";

export const metadata: Metadata = {
  title: "Soalan Lazim",
  description:
    "Jawapan kepada soalan lazim tentang KiraFaraid: kesahan kiraan, mazhab yang digunakan, harta sepencarian, wasiat, Baitulmal, privasi data, dan kos.",
};

type Faq = {
  q: string;
  qEn: string;
  aBm: string;
  aEn: string;
};

const faqs: Faq[] = [
  {
    q: "Apakah itu faraid?",
    qEn: "What is faraid?",
    aBm: "Faraid ialah sistem pembahagian harta pusaka Islam yang ditetapkan dalam Al-Quran dan Sunnah, yang menentukan bahagian setiap waris berdasarkan hubungan kekeluargaan dengan si mati. Ia terpakai kepada harta pusaka orang Islam di Malaysia selepas ditolak perbelanjaan pengurusan jenazah, hutang, dan wasiat (jika ada).",
    aEn: "Faraid is the Islamic estate-distribution system set out in the Quran and Sunnah, which fixes each heir's share based on their family relationship to the deceased. It applies to a Muslim's estate in Malaysia after funeral expenses, debts, and any bequest have been deducted.",
  },
  {
    q: "Adakah kiraan KiraFaraid sah untuk urusan rasmi?",
    qEn: "Is a KiraFaraid calculation valid for official matters?",
    aBm: "Tidak. Keputusan KiraFaraid adalah panduan awal sahaja dan bukan pengganti penentuan rasmi. Untuk pembahagian harta pusaka sebenar, sila sahkan dengan Mahkamah Syariah, Amanah Raya Berhad, atau pegawai faraid berlesen.",
    aEn: "No. A KiraFaraid result is an initial guide only and not a substitute for an official determination. For actual estate distribution, please confirm with the Syariah Court, Amanah Raya Berhad, or a licensed faraid officer.",
  },
  {
    q: "Mazhab apa yang digunakan?",
    qEn: "Which school of thought (mazhab) is used?",
    aBm: "KiraFaraid mengikut mazhab Syafie, diselaraskan dengan amalan e-Faraid Jabatan Kemajuan Islam Malaysia (JAKIM) — mazhab yang paling meluas digunakan dalam urusan faraid di Malaysia.",
    aEn: "KiraFaraid follows the Shafi'i school, aligned with the e-Faraid practice of Malaysia's Department of Islamic Development (JAKIM) — the school most widely used for faraid matters in Malaysia.",
  },
  {
    q: "Apakah harta sepencarian dan adakah ia dikira?",
    qEn: "What is harta sepencarian, and is it accounted for?",
    aBm: "Harta sepencarian ialah harta yang diperoleh bersama oleh pasangan sepanjang perkahwinan. Apabila Mod Malaysia dihidupkan, bahagian pasangan yang masih hidup daripada harta sepencarian diasingkan dahulu — di luar faraid — sebelum baki harta dibahagikan mengikut faraid.",
    aEn: "Harta sepencarian is property jointly acquired by a couple during marriage. When Malaysia Mode is enabled, the surviving spouse's share of that property is set aside first — outside faraid — before the remainder is distributed under faraid.",
  },
  {
    q: "Bagaimana wasiat (wasiyyah) dikendalikan?",
    qEn: "How is a bequest (wasiyyah) handled?",
    aBm: "Wasiat yang anda masukkan dihadkan secara automatik kepada maksimum 1/3 daripada baki harta selepas tolakan pengurusan jenazah, hutang, dan harta sepencarian. Jika jumlah yang dimasukkan melebihi had ini, KiraFaraid akan memotongnya kepada 1/3 sebelum faraid dikira, selaras dengan syarat bahawa wasiat tidak boleh diberikan kepada waris yang sedia mewarisi.",
    aEn: "Any bequest you enter is automatically capped at one-third of the estate remaining after funeral expenses, debts, and harta sepencarian. If the amount entered exceeds this cap, KiraFaraid scales it down to one-third before faraid is calculated, consistent with the rule that a bequest cannot go to an heir who already inherits.",
  },
  {
    q: "Apa jadi jika tiada waris — adakah harta ke Baitulmal?",
    qEn: "What happens if there are no heirs — does the estate go to Baitulmal?",
    aBm: "Jika tiada waris yang layak mewarisi dikesan, KiraFaraid akan menandakan baki harta sebagai kemungkinan diserahkan kepada Baitulmal (perbendaharaan awam/agama). Keadaan yang sama turut berlaku pada baki selepas bahagian tetap pasangan apabila tiada waris fardh atau asabah lain yang layak menerimanya.",
    aEn: "If no eligible heir is detected, KiraFaraid flags the remaining estate as potentially going to Baitulmal (the public treasury). The same applies to any remainder after the spouse's fixed share when no other eligible fardh or asabah heir exists.",
  },
  {
    q: "Adakah data saya disimpan?",
    qEn: "Is my data stored?",
    aBm: "Jika anda menggunakan kalkulator tanpa akaun, pengiraan berlaku sepenuhnya di peranti anda dan tiada data dihantar ke pelayan kami untuk pengiraan. Jika anda mendaftar akaun untuk menyimpan profil harta pusaka, data peribadi disulitkan dengan AES-256-GCM. Kami juga ada satu ciri statistik pilihan sendiri (opt-in) yang berkongsi komposisi waris dan julat kasar nilai harta secara tanpa nama untuk halaman Statistik — lihat halaman Privasi untuk butiran penuh.",
    aEn: "If you use the calculator without an account, the calculation runs entirely on your device and no data is sent to our servers to compute it. If you register an account to save an estate profile, personal data is encrypted with AES-256-GCM. There is also an opt-in statistics feature that shares heir composition and a coarse estate-value range anonymously for the Statistics page — see the Privacy page for full details.",
  },
  {
    q: "Adakah KWSP atau insurans dengan penama termasuk dalam pusaka?",
    qEn: "Are EPF (KWSP) savings or nominated insurance included in the estate?",
    aBm: "Tidak secara automatik. Wang KWSP dan faedah insurans yang mempunyai penama biasanya dibayar terus kepada penama mengikut peraturan skim berkenaan, dan tidak semestinya sebahagian daripada harta pusaka yang dibahagikan secara faraid. KiraFaraid menggesa anda menyemak sama ada terdapat penama KWSP/insurans yang perlu dikendalikan berasingan sebelum memasukkan nilai harta.",
    aEn: "Not automatically. EPF (KWSP) savings and nominated insurance benefits are usually paid directly to the nominee under the relevant scheme's rules, and are not necessarily part of the estate distributed by faraid. KiraFaraid prompts you to check for any KWSP/insurance nominee that needs separate handling before entering estate values.",
  },
  {
    q: "Berapa kos untuk menggunakan KiraFaraid?",
    qEn: "How much does KiraFaraid cost to use?",
    aBm: "Kalkulator faraid asas percuma digunakan tanpa perlu mendaftar akaun. Mendaftar akaun untuk menyimpan profil harta pusaka juga tidak dikenakan bayaran buat masa ini.",
    aEn: "The basic faraid calculator is free to use without registering an account. Registering an account to save an estate profile is also free of charge for now.",
  },
];

export default function SoalanLazimPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.aBm,
      },
    })),
  };

  return (
    <div className="kf-pattern-bg">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-1">
        <h1 className="text-3xl font-bold text-[var(--kf-emerald-deep)] mb-2">
          Soalan Lazim
        </h1>
        <p className="text-sm text-[var(--kf-olive)] mb-6">Frequently asked questions</p>

        <div className="flex flex-wrap gap-2 mb-8">
          <TrustBadge label="Mazhab Syafie" />
          <TrustBadge label="Selaras e-Faraid JAKIM" />
          <TrustBadge label="150+ ujian automatik" />
        </div>

        <div className="space-y-8">
          {faqs.map((faq) => (
            <section className="kf-card" key={faq.q}>
              <h2 className="text-lg font-bold text-[var(--kf-emerald-deep)] mb-2">
                {faq.q}
              </h2>
              <p className="text-slate-700 leading-relaxed mb-3">{faq.aBm}</p>
              <p className="text-slate-500 text-sm leading-relaxed">{faq.aEn}</p>
            </section>
          ))}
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
