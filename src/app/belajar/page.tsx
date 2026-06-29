"use client";
import { useLang, t } from "@/lib/i18n";
import { GLOSSARY } from "@/lib/faraid/explain";

export default function BelajarPage() {
  const { lang } = useLang();

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-emerald-800 mb-3">
        {t(lang, "Belajar Faraid", "Learn Faraid")}
      </h1>
      <p className="text-slate-600 leading-relaxed mb-10 max-w-2xl text-base">
        {t(
          lang,
          "Faraid ialah ilmu pembahagian harta pusaka orang Islam mengikut hukum syarak. Berikut adalah istilah-istilah utama yang perlu anda fahami sebelum atau semasa menggunakan kalkulator ini.",
          "Faraid is the Islamic science of distributing a deceased Muslim's estate according to religious law. Below are the key terms to understand before or while using this calculator."
        )}
      </p>

      <div className="grid gap-5 sm:grid-cols-2">
        {GLOSSARY.map((item) => (
          <div
            key={item.term}
            className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col gap-2"
          >
            <div className="flex items-baseline gap-3 flex-wrap">
              <h2 className="text-emerald-800 font-bold text-lg">{item.term}</h2>
              {item.ar && (
                <span
                  className="text-slate-400 text-base font-normal"
                  dir="rtl"
                  lang="ar"
                >
                  {item.ar}
                </span>
              )}
            </div>
            <p className="text-slate-700 text-sm leading-relaxed">
              {t(lang, item.bm, item.en)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
