"use client";
import { useLang } from "@/lib/i18n";

export default function LangToggle() {
  const { lang, setLang } = useLang();

  return (
    <div className="flex items-center gap-1 text-sm font-medium">
      <button
        onClick={() => setLang("bm")}
        className={`px-2.5 py-1 rounded transition-colors ${
          lang === "bm"
            ? "bg-white text-emerald-800 font-semibold"
            : "text-emerald-200 hover:text-white"
        }`}
        aria-label="Bahasa Melayu"
        aria-pressed={lang === "bm"}
      >
        BM
      </button>
      <span className="text-emerald-600 select-none">|</span>
      <button
        onClick={() => setLang("en")}
        className={`px-2.5 py-1 rounded transition-colors ${
          lang === "en"
            ? "bg-white text-emerald-800 font-semibold"
            : "text-emerald-200 hover:text-white"
        }`}
        aria-label="English"
        aria-pressed={lang === "en"}
      >
        EN
      </button>
    </div>
  );
}
