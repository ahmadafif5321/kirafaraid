"use client";
import Link from "next/link";
import { useLang, t } from "@/lib/i18n";

const FEATURES = [
  {
    titleBm: "Tepat & telus",
    titleEn: "Accurate & transparent",
    descBm: "Mengikut e-Faraid JAKIM dan mazhab Syafie yang diamalkan di Malaysia.",
    descEn: "Follows JAKIM e-Faraid and the Shafi'i school practised in Malaysia.",
    icon: (
      <svg className="w-7 h-7 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    titleBm: "Belajar sambil mengira",
    titleEn: "Learn as you calculate",
    descBm: "Setiap bahagian dijelaskan dengan terperinci supaya anda faham hak setiap waris.",
    descEn: "Every share is explained in detail so you understand each heir's right.",
    icon: (
      <svg className="w-7 h-7 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
      </svg>
    ),
  },
  {
    titleBm: "Privasi terjaga",
    titleEn: "Privacy protected",
    descBm: "Pengiraan dilakukan sepenuhnya di peranti anda — tiada data dihantar ke pelayan.",
    descEn: "Calculations run entirely on your device — no data is sent to any server.",
    icon: (
      <svg className="w-7 h-7 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
      </svg>
    ),
  },
] as const;

export default function HomePage() {
  const { lang } = useLang();

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-b from-emerald-800 to-emerald-700 text-white">
        <div className="max-w-4xl mx-auto px-4 py-20 sm:py-28 text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight mb-6">
            {t(
              lang,
              "Kira pembahagian harta pusaka anda dengan tepat",
              "Calculate your estate distribution accurately"
            )}
          </h1>
          <p className="text-emerald-100 text-lg sm:text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
            {t(
              lang,
              "Kalkulator faraid yang mudah, telus, dan boleh dipercayai — mengikut hukum syarak dan amalan JAKIM.",
              "A simple, transparent, and trustworthy faraid calculator — following Islamic law and JAKIM practice."
            )}
          </p>
          <Link
            href="/kira"
            className="inline-block bg-white text-emerald-800 font-bold text-lg px-8 py-4 rounded-xl shadow-lg hover:bg-emerald-50 active:scale-95 transition-all"
          >
            {t(lang, "Mula Kira Sekarang", "Start Calculating Now")}
          </Link>
        </div>
      </section>

      {/* Feature cards */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <div className="grid gap-6 sm:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.titleBm}
              className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col gap-4"
            >
              <div className="w-12 h-12 rounded-lg bg-emerald-50 flex items-center justify-center">
                {f.icon}
              </div>
              <h2 className="text-emerald-800 font-semibold text-lg leading-snug">
                {t(lang, f.titleBm, f.titleEn)}
              </h2>
              <p className="text-slate-600 text-sm leading-relaxed">
                {t(lang, f.descBm, f.descEn)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Belajar section */}
      <section className="bg-teal-50 border-y border-teal-100">
        <div className="max-w-4xl mx-auto px-4 py-14 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-teal-800 mb-4">
            {t(
              lang,
              "Ingin memahami faraid dengan lebih lanjut?",
              "Want to understand faraid in more depth?"
            )}
          </h2>
          <p className="text-teal-700 mb-8 max-w-xl mx-auto leading-relaxed">
            {t(
              lang,
              "Layari laman Belajar kami untuk memahami istilah-istilah faraid, cara pengiraan, dan hak setiap waris.",
              "Visit our Learn page to understand faraid terminology, calculation methods, and the rights of each heir."
            )}
          </p>
          <Link
            href="/belajar"
            className="inline-block bg-teal-700 text-white font-semibold px-7 py-3 rounded-xl hover:bg-teal-800 active:scale-95 transition-all"
          >
            {t(lang, "Belajar Faraid", "Learn Faraid")} &rarr;
          </Link>
        </div>
      </section>
    </div>
  );
}
