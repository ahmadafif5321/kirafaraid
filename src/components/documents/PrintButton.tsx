"use client";
import { useLang, t } from "@/lib/i18n";

export default function PrintButton() {
  const { lang } = useLang();
  return (
    <div className="mx-auto mb-2 max-w-[800px] px-4 print:hidden">
      <button
        onClick={() => window.print()}
        className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
      >
        {t(lang, "Cetak / Simpan PDF", "Print / Save PDF")}
      </button>
    </div>
  );
}
