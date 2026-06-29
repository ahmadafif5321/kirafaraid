"use client";

import type { FaraidResult, FaraidInput } from "@/lib/faraid/types";
import type { EstateBreakdown } from "@/lib/faraid/estate";
import { heirLabel, explainShare, fractionText } from "@/lib/faraid/explain";
import { rm } from "@/lib/format";
import { useLang, t } from "@/lib/i18n";

interface ResultsProps {
  result: FaraidResult;
  breakdown?: EstateBreakdown | null;
  input?: FaraidInput | null;
  onReset: () => void;
}

export default function Results({ result, breakdown, input, onReset }: ResultsProps) {
  const { lang } = useLang();
  const total = result.shares.reduce((sum, s) => sum + s.amount, 0);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-emerald-800">
            {t(lang, "Keputusan Faraid", "Faraid Result")}
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {t(lang, `Harta: ${rm(result.estate)}`, `Estate: ${rm(result.estate)}`)}
          </p>
        </div>
        <button
          onClick={onReset}
          className="text-sm px-3 py-1.5 rounded-lg border border-emerald-300 text-emerald-700 hover:bg-emerald-50 transition-colors font-medium"
        >
          ↺ {t(lang, "Kira semula", "Recalculate")}
        </button>
      </div>

      {/* Awl / Radd badges */}
      {(result.awlApplied || result.raddApplied) && (
        <div className="flex flex-wrap gap-2">
          {result.awlApplied && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-700 border border-orange-200">
              ⚖ {t(lang, "'Awl dipakai — bahagian tetap melebihi 100%", "'Awl applied — fixed shares exceed 100%")}
            </span>
          )}
          {result.raddApplied && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-100 text-sky-700 border border-sky-200">
              ↩ {t(lang, "Radd dipakai — lebihan dikembalikan", "Radd applied — surplus returned")}
            </span>
          )}
        </div>
      )}

      {/* Advisories */}
      {result.notes.length > 0 && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-2">
          <p className="text-sm font-semibold text-amber-800">
            {t(lang, "Makluman Penting", "Important Notices")}
          </p>
          {result.notes.map((note, i) => (
            <p key={i} className="text-sm text-amber-700 leading-relaxed">
              • {note}
            </p>
          ))}
        </div>
      )}

      {/* Estate breakdown (Malaysia full mode) */}
      {breakdown && (
        <div className="rounded-xl bg-teal-50 border border-teal-100 p-4">
          <p className="text-sm font-semibold text-teal-800 mb-3">
            {t(lang, "Pengiraan Harta Bersih (Mod Malaysia)", "Net Estate Calculation (Malaysia Mode)")}
          </p>
          <div className="space-y-1.5">
            {breakdown.steps.map((s, i) => {
              const isLast = i === breakdown.steps.length - 1;
              const isDeduction = s.amount < 0;
              return (
                <div key={i} className={`flex justify-between text-sm ${isLast ? "pt-2 mt-1 border-t border-teal-200 font-semibold" : ""}`}>
                  <span className={isLast ? "text-teal-800" : "text-gray-600"}>{s.label}</span>
                  <span className={isLast ? "text-teal-800" : isDeduction ? "text-red-600" : "text-gray-800"}>
                    {rm(s.amount)}
                  </span>
                </div>
              );
            })}
          </div>
          {breakdown.wasiyyahCapped && (
            <p className="mt-2 text-xs text-amber-600">
              ⚠ {t(lang, "Wasiat telah dihadkan kepada 1/3 harta.", "Bequest was capped at 1/3 of the estate.")}
            </p>
          )}
        </div>
      )}

      {/* Shares */}
      <div className="space-y-3">
        {result.shares.map((share) => (
          <div
            key={share.key}
            className="rounded-xl border border-gray-100 shadow-sm bg-white overflow-hidden"
          >
            <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {/* Heir name + count */}
              <div className="col-span-2 sm:col-span-1">
                <p className="text-xs text-gray-400 mb-0.5">{t(lang, "Waris", "Heir")}</p>
                <p className="font-semibold text-gray-800 text-sm leading-snug">
                  {heirLabel(share.key, lang)}
                </p>
                {share.count > 1 && (
                  <p className="text-xs text-gray-400 mt-0.5">
                    × {share.count} {t(lang, "orang", "persons")}
                  </p>
                )}
              </div>

              {/* Fraction */}
              <div>
                <p className="text-xs text-gray-400 mb-0.5">{t(lang, "Bahagian", "Share")}</p>
                <p className="font-bold text-emerald-700 text-xl leading-none mt-1">
                  {fractionText(share)}
                </p>
              </div>

              {/* Group total */}
              <div>
                <p className="text-xs text-gray-400 mb-0.5">{t(lang, "Jumlah", "Total")}</p>
                <p className="font-semibold text-gray-800 text-sm">{rm(share.amount)}</p>
              </div>

              {/* Per-person (only when multiple) */}
              {share.count > 1 && (
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">{t(lang, "Setiap seorang", "Per person")}</p>
                  <p className="font-semibold text-gray-800 text-sm">{rm(share.amountEach)}</p>
                </div>
              )}
            </div>

            {/* Explanation — the teaching section */}
            <div className="bg-emerald-50 border-t border-emerald-100 px-4 py-2.5">
              <p className="text-xs text-emerald-700 leading-relaxed italic">
                {explainShare(share, lang)}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Total bar */}
      <div className="rounded-xl bg-emerald-700 px-5 py-4 flex items-center justify-between">
        <span className="text-white font-medium text-sm">
          {t(lang, "Jumlah diagihkan", "Total distributed")}
        </span>
        <span className="text-white font-bold text-xl">{rm(total)}</span>
      </div>

      {/* Disclaimer */}
      <p className="text-xs text-gray-400 text-center leading-relaxed px-2 border-t pt-4">
        {t(
          lang,
          "Kiraan ini adalah panduan sahaja berdasarkan mazhab Syafie selaras dengan amalan JAKIM e-Faraid. Untuk pengesahan dan pembahagian rasmi, sila rujuk pegawai faraid atau mahkamah syariah yang berkenaan.",
          "This calculation is a guide only, based on the Shafi'i school aligned with JAKIM e-Faraid practice. For official confirmation and distribution, please consult a faraid officer or the relevant Syariah court."
        )}
      </p>

      {/* Document funnel CTA — save case & generate the official summary */}
      {input && (
        <div className="rounded-xl bg-white border-2 border-emerald-600 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-emerald-800">
              {t(lang, "Simpan kes & jana Ringkasan Pembahagian", "Save this case & generate the summary")}
            </p>
            <p className="text-xs text-emerald-600 mt-0.5">
              {t(
                lang,
                "Daftar akaun percuma untuk simpan kes ini, namakan waris, dan jana dokumen untuk dicetak.",
                "Create a free account to save this case, name the heirs, and generate a printable document.",
              )}
            </p>
          </div>
          <a
            href={`/daftar?seed=${encodeURIComponent(btoa(JSON.stringify(input)))}`}
            className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors"
          >
            {t(lang, "Daftar & Jana", "Sign up & Generate")} →
          </a>
        </div>
      )}

      {/* Sadaqah CTA */}
      <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-800">
            {t(lang, "Ingin sedekahkan sebahagian?", "Give part as sadaqah?")}
          </p>
          <p className="text-xs text-emerald-600 mt-0.5">
            {t(
              lang,
              "Gunakan bahagian anda sebagai titik tolak untuk bersedekah secara sukarela.",
              "Use your share as a starting point for a voluntary sadaqah contribution."
            )}
          </p>
        </div>
        <a
          href={`/sadaqah?from=faraid&amount=${total}`}
          className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
        >
          {t(lang, "Pergi ke Sedekah", "Go to Sadaqah")} →
        </a>
      </div>

      {/* Bottom reset */}
      <button
        onClick={onReset}
        className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-colors"
      >
        {t(lang, "↺  Kira semula", "↺  Recalculate")}
      </button>
    </div>
  );
}
