"use client";
import { useState } from "react";
import Link from "next/link";
import { useLang, t } from "@/lib/i18n";
import Section from "@/components/ui/Section";
import GeometricDivider from "@/components/ui/GeometricDivider";
import MotionReveal from "@/components/ui/MotionReveal";
import TrustBadge from "@/components/ui/TrustBadge";
import AnimatedNumber from "@/components/ui/AnimatedNumber";
import { SCENARIOS } from "@/lib/faraid/scenarios";
import { HeirAvatar, DeceasedAvatar, ScenarioBadge } from "@/components/ui/HeirAvatar";
import type { HeirIconKind } from "@/lib/faraid/petaWaris";
import { rm } from "@/lib/format";

const STEPS = [
  {
    bm: "Masukkan waris",
    en: "Enter the heirs",
    descBm: "Nyatakan pasangan, anak, ibu bapa dan waris lain yang masih hidup.",
    descEn: "State the spouse, children, parents, and other surviving heirs.",
  },
  {
    bm: "Semak harta",
    en: "Check the estate",
    descBm: "Masukkan nilai pusaka bersih selepas ditolak hutang dan wasiat.",
    descEn: "Enter the net estate value after debts and bequests are deducted.",
  },
  {
    bm: "Lihat pembahagian",
    en: "See the distribution",
    descBm: "KiraFaraid mengira bahagian setiap waris mengikut hukum faraid.",
    descEn: "KiraFaraid computes each heir's share according to faraid rules.",
  },
  {
    bm: "Faham sebab",
    en: "Understand the reasoning",
    descBm: "Setiap bahagian disertai penjelasan ringkas — kenapa, bukan sekadar berapa.",
    descEn: "Every share comes with a short explanation — why, not just how much.",
  },
  {
    bm: "Sediakan langkah seterusnya",
    en: "Prepare next steps",
    descBm: "Dapatkan senarai tindakan awal sebagai panduan permulaan.",
    descEn: "Get an early action-plan list as a starting guide.",
  },
] as const;

const TRUST_ITEMS = [
  {
    bm: "Kiraan deterministik & diuji",
    en: "Deterministic & tested calculations",
    descBm: "Diselaraskan dengan amalan e-Faraid JAKIM dan mazhab Syafie yang diamalkan di Malaysia.",
    descEn: "Aligned with JAKIM e-Faraid practice and the Shafi'i school practised in Malaysia.",
  },
  {
    bm: "Bahasa Melayu mudah difahami",
    en: "Plain, easy-to-follow Malay",
    descBm: "Istilah faraid diterangkan dalam bahasa harian, bukan jargon undang-undang.",
    descEn: "Faraid terms are explained in everyday language, not legal jargon.",
  },
  {
    bm: "Privasi terjaga",
    en: "Privacy protected",
    descBm: "Kiraan tanpa akaun berlaku sepenuhnya di peranti anda — tiada data dihantar ke pelayan.",
    descEn: "Calculations without an account run entirely on your device — no data is sent to any server.",
  },
  {
    bm: "Panduan awal, bukan nasihat undang-undang",
    en: "An early guide, not legal advice",
    descBm: "Sahkan keputusan rasmi dengan pihak berautoriti atau profesional faraid.",
    descEn: "Confirm the official distribution with an authority or a faraid professional.",
  },
] as const;

const ACTION_PLAN = [
  {
    bm: "Sahkan senarai waris dan status hidup masing-masing.",
    en: "Confirm the list of heirs and each one's living status.",
  },
  {
    bm: "Kumpulkan nilai penuh harta pusaka bersih selepas hutang dan wasiat.",
    en: "Gather the full net estate value after debts and bequests.",
  },
  {
    bm: "Rujuk pegawai faraid atau Mahkamah Syariah untuk pengesahan rasmi.",
    en: "Refer to a faraid officer or the Syariah Court for official confirmation.",
  },
] as const;

export default function HomePage() {
  const { lang } = useLang();
  // On small screens the scenario list gets long, so collapse to the first
  // three and reveal the rest on demand. From md: up all six always show.
  const [showAllScenarios, setShowAllScenarios] = useState(false);
  const MOBILE_VISIBLE_SCENARIOS = 3;

  return (
    <div>
      {/* 1. Hero */}
      <section className="relative kf-pattern-bg" style={{ backgroundColor: "var(--kf-ivory)" }}>
        <div className="relative max-w-5xl mx-auto px-4 py-16 sm:py-24 grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="text-center lg:text-left">
            <h1
              className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight mb-6"
              style={{ color: "var(--kf-emerald-deep)" }}
            >
              {t(
                lang,
                "Kira Faraid Dengan Jelas, Teratur & Mudah Difahami",
                "Calculate Faraid Clearly, Systematically & Simply"
              )}
            </h1>
            <p
              className="text-base sm:text-lg mb-10 max-w-xl mx-auto lg:mx-0 leading-relaxed"
              style={{ color: "var(--kf-olive)" }}
            >
              {t(
                lang,
                "Masukkan waris dan nilai pusaka. KiraFaraid membantu anda melihat pembahagian, memahami sebab setiap bahagian, dan menyediakan langkah seterusnya sebagai panduan awal.",
                "Enter the heirs and the estate value. KiraFaraid helps you see the distribution, understand the reason behind each share, and get a starting guide for next steps."
              )}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
              <Link
                href="/kira"
                className="kf-touch kf-focus inline-flex items-center justify-center rounded-xl px-8 py-4 font-bold text-white shadow-sm transition-colors active:scale-[0.98]"
                style={{ backgroundColor: "var(--kf-emerald)" }}
              >
                {t(lang, "Mula Kira Faraid", "Start Calculating Faraid")}
              </Link>
              <a
                href="#contoh"
                className="kf-touch kf-focus inline-flex items-center justify-center rounded-xl border px-8 py-4 font-semibold transition-colors"
                style={{ borderColor: "var(--kf-emerald)", color: "var(--kf-emerald-deep)" }}
              >
                {t(lang, "Lihat Contoh Keputusan", "See an Example Result")}
              </a>
            </div>
          </div>

          {/* Mini Peta Waris preview mockup */}
          <div className="kf-card mx-auto w-full max-w-sm" aria-hidden="true">
            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-center mb-4" style={{ color: "var(--kf-olive)" }}>
              {t(lang, "Pratonton Peta Waris", "Heir Map Preview")}
            </p>
            <div className="flex flex-col items-center gap-2">
              <div
                className="flex min-w-[100px] flex-col items-center justify-center rounded-xl border border-dashed px-3 py-2"
                style={{ borderColor: "var(--kf-amber)", backgroundColor: "var(--kf-sand)" }}
              >
                <DeceasedAvatar size={28} />
                <span className="mt-1 text-xs font-semibold" style={{ color: "var(--kf-amber)" }}>
                  {t(lang, "Si Mati", "Deceased")}
                </span>
              </div>
              <span aria-hidden="true" className="h-4 w-px" style={{ backgroundColor: "var(--kf-emerald)", opacity: 0.25 }} />
              <div className="flex flex-wrap items-stretch justify-center gap-2">
                <PreviewNode icon="female" labelBm="Isteri" labelEn="Wife" fraction="1/8" amount="RM37,500" />
                <PreviewNode icon="female" labelBm="Ibu" labelEn="Mother" fraction="1/6" amount="RM50,000" />
              </div>
              <span aria-hidden="true" className="h-4 w-px" style={{ backgroundColor: "var(--kf-emerald)", opacity: 0.25 }} />
              <PreviewNode
                icon="neutral"
                labelBm="Anak-anak"
                labelEn="Children"
                fraction={t(lang, "baki", "residue")}
                amount="RM212,500"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Scenario cards */}
      <Section
        title={t(lang, "Mula dengan situasi biasa", "Start with a common situation")}
        subtitle={t(
          lang,
          "Pilih situasi yang hampir sama dengan keluarga anda untuk pra-isi borang secara automatik.",
          "Pick the situation closest to your family to auto-fill the form."
        )}
        tone="ivory"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SCENARIOS.map((s, i) => (
            <MotionReveal
              key={s.id}
              delay={i * 70}
              className={
                i >= MOBILE_VISIBLE_SCENARIOS && !showAllScenarios
                  ? "hidden md:block"
                  : ""
              }
            >
              <Link
                href={`/kira?senario=${s.id}`}
                className="kf-card kf-focus flex h-full flex-col gap-2 transition-transform hover:-translate-y-1"
              >
                <ScenarioBadge kind={s.icon} />
                <h3 className="font-semibold leading-snug" style={{ color: "var(--kf-emerald-deep)" }}>
                  {t(lang, s.titleBm, s.titleEn)}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--kf-olive)" }}>
                  {t(lang, s.descBm, s.descEn)}
                </p>
              </Link>
            </MotionReveal>
          ))}
        </div>
        {SCENARIOS.length > MOBILE_VISIBLE_SCENARIOS && (
          <div className="mt-4 md:hidden">
            <button
              type="button"
              onClick={() => setShowAllScenarios((v) => !v)}
              aria-expanded={showAllScenarios}
              className="kf-touch kf-focus w-full rounded-xl border px-4 py-3 text-sm font-semibold transition-colors"
              style={{ borderColor: "var(--kf-emerald)", color: "var(--kf-emerald-deep)" }}
            >
              {showAllScenarios
                ? t(lang, "Tunjukkan kurang", "Show fewer")
                : t(lang, "Lihat semua situasi", "See all situations")}
            </button>
          </div>
        )}
      </Section>

      {/* 3. Cara KiraFaraid membantu */}
      <Section
        title={t(lang, "Cara KiraFaraid membantu", "How KiraFaraid helps")}
        tone="sand"
      >
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map((step, i) => (
            <MotionReveal key={step.bm} as="li" delay={i * 70} className="flex flex-col gap-2">
              <span
                className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-white"
                style={{ backgroundColor: "var(--kf-emerald)" }}
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <p className="font-semibold leading-snug" style={{ color: "var(--kf-emerald-deep)" }}>
                {t(lang, step.bm, step.en)}
              </p>
              <p className="text-sm leading-relaxed" style={{ color: "var(--kf-olive)" }}>
                {t(lang, step.descBm, step.descEn)}
              </p>
            </MotionReveal>
          ))}
        </ol>
      </Section>

      {/* 4. Trust section */}
      <Section
        title={t(lang, "Kenapa boleh dipercayai", "Why it can be trusted")}
        tone="ivory"
      >
        <div className="flex flex-wrap gap-2 mb-8">
          <TrustBadge label={t(lang, "e-Faraid JAKIM", "JAKIM e-Faraid")} />
          <TrustBadge label={t(lang, "Mazhab Syafie", "Shafi'i school")} />
          <TrustBadge label={t(lang, "Ujian automatik", "Automated tests")} />
          <TrustBadge label={t(lang, "Tiada akaun diperlukan", "No account required")} />
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          {TRUST_ITEMS.map((item) => (
            <div key={item.bm} className="flex flex-col gap-1">
              <h3 className="font-semibold leading-snug" style={{ color: "var(--kf-emerald-deep)" }}>
                {t(lang, item.bm, item.en)}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: "var(--kf-olive)" }}>
                {t(lang, item.descBm, item.descEn)}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-8 text-sm leading-relaxed" style={{ color: "var(--kf-olive)" }}>
          <AnimatedNumber value={150} format={(n) => `${Math.round(n)}+`} className="font-bold" />
          {" "}
          {t(lang, "ujian automatik menyemak konsistensi kiraan pada setiap kemas kini.", "automated tests check calculation consistency on every update.")}
          {" "}
          <Link href="/metodologi" className="kf-focus font-semibold underline underline-offset-2" style={{ color: "var(--kf-emerald)" }}>
            {t(lang, "Baca metodologi penuh", "Read the full methodology")} &rarr;
          </Link>
        </p>
      </Section>

      {/* 5. Contoh keputusan */}
      <div id="contoh">
        <Section
          title={t(lang, "Contoh keputusan", "Example result")}
          subtitle={t(
            lang,
            "Anggaran pusaka bersih RM300,000 — si mati meninggalkan seorang isteri, seorang ibu, dan anak-anak.",
            "A net estate of RM300,000 — the deceased is survived by a wife, a mother, and children."
          )}
          tone="sand"
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="kf-card">
              <h3 className="font-semibold mb-4" style={{ color: "var(--kf-emerald-deep)" }}>
                {t(lang, "Ringkasan pembahagian", "Distribution summary")}
              </h3>
              <ul className="divide-y" style={{ borderColor: "color-mix(in srgb, var(--kf-olive) 20%, transparent)" }}>
                <ResultRow labelBm="Isteri" labelEn="Wife" fraction="1/8" amount={37_500} />
                <ResultRow labelBm="Ibu" labelEn="Mother" fraction="1/6" amount={50_000} />
                <ResultRow
                  labelBm="Anak-anak (baki)"
                  labelEn="Children (residue)"
                  fraction={t(lang, "asabah", "residuary")}
                  amount={212_500}
                />
              </ul>
              <div className="mt-4 pt-4 flex items-baseline justify-between border-t" style={{ borderColor: "color-mix(in srgb, var(--kf-olive) 20%, transparent)" }}>
                <span className="text-sm font-semibold" style={{ color: "var(--kf-olive)" }}>
                  {t(lang, "Jumlah pusaka", "Total estate")}
                </span>
                <span className="font-bold" style={{ color: "var(--kf-emerald-deep)" }}>
                  {rm(300_000)}
                </span>
              </div>
            </div>

            <div className="kf-card-sand flex flex-col gap-4">
              <div>
                <h3 className="font-semibold mb-2" style={{ color: "var(--kf-emerald-deep)" }}>
                  {t(lang, "Kenapa bahagian ini?", "Why these shares?")}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--kf-olive)" }}>
                  {t(
                    lang,
                    "Isteri menerima 1/8 kerana wujud anak. Ibu menerima 1/6 kerana si mati mempunyai anak. Baki harta selepas itu jatuh kepada anak-anak sebagai asabah, dengan anak lelaki menerima dua kali ganda bahagian anak perempuan.",
                    "The wife receives 1/8 because there are children. The mother receives 1/6 because the deceased has children. The remaining estate then goes to the children as residuary heirs, with sons receiving twice the share of daughters."
                  )}
                </p>
              </div>
              <GeometricDivider />
              <div>
                <h3 className="font-semibold mb-2" style={{ color: "var(--kf-emerald-deep)" }}>
                  {t(lang, "Contoh langkah seterusnya", "Example next steps")}
                </h3>
                <ol className="space-y-2">
                  {ACTION_PLAN.map((item, i) => (
                    <li key={item.bm} className="flex gap-2 text-sm leading-relaxed" style={{ color: "var(--kf-olive)" }}>
                      <span className="font-bold" style={{ color: "var(--kf-gold)" }}>{i + 1}.</span>
                      <span>{t(lang, item.bm, item.en)}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </Section>
      </div>

      {/* 6. Disclaimer strip */}
      <div className="max-w-3xl mx-auto px-4">
        <GeometricDivider />
      </div>
      <div className="max-w-3xl mx-auto px-4 pb-12 text-center">
        <p className="text-sm leading-relaxed" style={{ color: "var(--kf-olive)" }}>
          {t(
            lang,
            "KiraFaraid ialah alat panduan awal. Untuk pembahagian rasmi, sila sahkan dengan pihak berautoriti atau profesional.",
            "KiraFaraid is an early guidance tool. For an official distribution, please confirm with an authority or a professional."
          )}
        </p>
      </div>

      {/* 7. Belajar row */}
      <div className="border-t" style={{ borderColor: "color-mix(in srgb, var(--kf-olive) 20%, transparent)" }}>
        <div className="max-w-5xl mx-auto px-4 py-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <p className="text-sm leading-relaxed" style={{ color: "var(--kf-olive)" }}>
            {t(
              lang,
              "Ingin memahami istilah dan cara pengiraan faraid dengan lebih lanjut?",
              "Want to understand faraid terms and calculation methods in more depth?"
            )}
          </p>
          <Link
            href="/belajar"
            className="kf-touch kf-focus inline-flex items-center justify-center rounded-xl px-6 py-3 font-semibold whitespace-nowrap"
            style={{ backgroundColor: "var(--kf-emerald-deep)", color: "var(--kf-white)" }}
          >
            {t(lang, "Belajar Faraid", "Learn Faraid")} &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}

function PreviewNode({
  icon,
  labelBm,
  labelEn,
  fraction,
  amount,
}: {
  icon: HeirIconKind;
  labelBm: string;
  labelEn: string;
  fraction: string;
  amount: string;
}) {
  const { lang } = useLang();
  return (
    <div
      className="flex min-w-[100px] flex-col items-center justify-center rounded-xl border bg-white px-3 py-2 shadow-sm"
      style={{ borderColor: "color-mix(in srgb, var(--kf-olive) 22%, transparent)" }}
    >
      <HeirAvatar kind={icon} size={28} />
      <span className="mt-1 text-xs font-semibold text-gray-800">{t(lang, labelBm, labelEn)}</span>
      <span className="mt-1 text-sm font-bold leading-none" style={{ color: "var(--kf-emerald)" }}>{amount}</span>
      <span className="mt-0.5 text-[11px] font-semibold" style={{ color: "var(--kf-gold)" }}>{fraction}</span>
    </div>
  );
}

function ResultRow({
  labelBm,
  labelEn,
  fraction,
  amount,
}: {
  labelBm: string;
  labelEn: string;
  fraction: string;
  amount: number;
}) {
  const { lang } = useLang();
  return (
    <li className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
      <div>
        <p className="font-medium text-gray-800">{t(lang, labelBm, labelEn)}</p>
        <p className="text-xs font-semibold" style={{ color: "var(--kf-gold)" }}>{fraction}</p>
      </div>
      <span className="font-bold" style={{ color: "var(--kf-emerald-deep)" }}>{rm(amount)}</span>
    </li>
  );
}
