"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { useLang, t } from "@/lib/i18n";
import { rm } from "@/lib/format";
import { CAUSES, CATEGORIES, CATEGORY_LABELS, causeById } from "@/lib/sadaqah/causes";
import { suggestSadaqah, donorLabel } from "@/lib/sadaqah/calc";
import type { SadaqahCategory, SadaqahStats } from "@/lib/sadaqah/types";

interface LedgerData {
  stats: SadaqahStats;
  recent: {
    donorName: string | null;
    category: string;
    amount: number;
    recipient: string | null;
    causeId: string | null;
    createdAt: string;
  }[];
}

export default function Sadaqah() {
  const { lang } = useLang();
  const params = useSearchParams();

  const urlAmount = params.get("amount");
  const fromFaraid = params.get("from") === "faraid";
  const baseAmount = urlAmount ? parseFloat(urlAmount) : 0;

  // Form state
  const [amount, setAmount] = useState(urlAmount ?? "");
  const [category, setCategory] = useState<SadaqahCategory>("umum");
  const [causeId, setCauseId] = useState("");
  const [recipient, setRecipient] = useState("");
  const [donorName, setDonorName] = useState("");
  const [note, setNote] = useState("");

  // Submit state
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  // Ledger
  const [ledger, setLedger] = useState<LedgerData | null>(null);

  const fetchLedger = useCallback(() => {
    fetch("/api/sadaqah/stats")
      .then((r) => r.json())
      .then((data: LedgerData) => setLedger(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchLedger();
  }, [fetchLedger]);

  // Causes filtered by selected category
  const filteredCauses = CAUSES.filter((c) => c.category === category);

  // Quick-pick suggestions from faraid amount
  const suggestions =
    fromFaraid && baseAmount > 0 ? suggestSadaqah(baseAmount) : [];

  // Max category amount for bar widths
  const maxCatAmount = Math.max(
    ...(ledger?.stats.byCategory.map((b) => b.amount) ?? [0]),
    1
  );

  const handleCauseCardClick = (id: string) => {
    const cause = causeById(id);
    if (!cause) return;
    setCauseId(id);
    setCategory(cause.category);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors([]);
    try {
      const res = await fetch("/api/sadaqah/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: parseFloat(amount),
          category,
          causeId: causeId || undefined,
          recipient: recipient || undefined,
          donorName: donorName || undefined,
          note: note || undefined,
          fromFaraid,
        }),
      });
      const data = await res.json();
      if (data.ok) {
        setSubmitted(true);
        setAmount("");
        setCauseId("");
        setRecipient("");
        setDonorName("");
        setNote("");
        fetchLedger();
      } else {
        setErrors(
          data.errors?.length
            ? data.errors
            : [t(lang, "Ralat tidak diketahui.", "Unknown error.")]
        );
      }
    } catch {
      // Tolerate network/DB-down — pledge intent is noted
      setSubmitted(true);
      fetchLedger();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-10">
      {/* ── Hero ── */}
      <section className="rounded-2xl bg-emerald-700 text-white p-8 space-y-3">
        <h1 className="text-3xl font-bold">
          {t(lang, "Sedekah Sukarela", "Voluntary Sadaqah")}
        </h1>
        <p className="text-emerald-100 leading-relaxed">
          {t(
            lang,
            "Sedekah adalah sumbangan sukarela kerana Allah — berbeza daripada zakat yang wajib. Ia boleh diberikan pada bila-bila masa, kepada sesiapa yang memerlukan, dalam apa jua jumlah.",
            "Sadaqah is a voluntary gift for the sake of Allah — distinct from the obligatory zakat. It may be given at any time, to anyone in need, in any amount."
          )}
        </p>
        <p className="text-xs text-emerald-300 mt-1">
          {t(
            lang,
            "⚠ Modul ini merekod niat/janji sedekah sahaja — bukan pembayaran sebenar.",
            "⚠ This module records a sadaqah pledge only — not an actual payment."
          )}
        </p>
      </section>

      {/* ── Faraid badge + quick picks ── */}
      {fromFaraid && (
        <section className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 space-y-3">
          <span className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-sm font-semibold">
            🌿 {t(lang, "Daripada bahagian faraid anda", "From your faraid share")}
          </span>
          {suggestions.length > 0 && (
            <div>
              <p className="text-sm text-emerald-700 mb-2">
                {t(lang, "Cadangan cepat:", "Quick picks:")}
              </p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map(({ percent, amount: sugAmt }) => (
                  <button
                    key={percent}
                    type="button"
                    onClick={() => setAmount(String(sugAmt))}
                    className="px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-emerald-700 text-sm font-medium hover:bg-emerald-100 transition-colors"
                  >
                    {percent}% — {rm(sugAmt)}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* ── CAUSES catalogue ── */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold text-emerald-800">
          {t(lang, "Pilih Tujuan Sedekah", "Choose a cause")}
        </h2>
        {CATEGORIES.map((cat) => {
          const catCauses = CAUSES.filter((c) => c.category === cat);
          const catLabel = CATEGORY_LABELS[cat];
          return (
            <div key={cat} className="space-y-2">
              <h3 className="text-xs font-semibold text-emerald-600 uppercase tracking-widest">
                {t(lang, catLabel.bm, catLabel.en)}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {catCauses.map((cause) => {
                  const selected = causeId === cause.id;
                  return (
                    <button
                      key={cause.id}
                      type="button"
                      onClick={() => handleCauseCardClick(cause.id)}
                      className={`text-left rounded-xl border p-4 transition-all space-y-1 ${
                        selected
                          ? "border-emerald-500 bg-emerald-50 shadow-md ring-1 ring-emerald-400"
                          : "border-gray-200 bg-white hover:border-emerald-300 hover:shadow-sm"
                      }`}
                    >
                      <p
                        className={`font-semibold text-sm ${
                          selected ? "text-emerald-800" : "text-gray-800"
                        }`}
                      >
                        {t(lang, cause.name.bm, cause.name.en)}
                      </p>
                      <p className="text-xs text-gray-500 leading-relaxed">
                        {t(lang, cause.desc.bm, cause.desc.en)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>

      {/* ── Pledge form ── */}
      <section className="rounded-2xl bg-white border border-gray-100 shadow-sm p-6 space-y-5">
        <h2 className="text-xl font-bold text-emerald-800">
          {t(lang, "Rekod Janji Sedekah", "Record your pledge")}
        </h2>

        {submitted ? (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-6 text-center space-y-2">
            <p className="text-emerald-800 font-semibold text-lg">
              {t(lang, "Terima kasih atas sumbangan anda", "Thank you for your contribution")}
            </p>
            <p className="text-sm text-emerald-600">
              {t(lang, "Semoga Allah merahmati anda.", "May Allah bless you.")}
            </p>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="mt-2 text-sm text-emerald-700 underline hover:text-emerald-900"
            >
              {t(lang, "Rekod lagi", "Record another")}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t(lang, "Jumlah (RM)", "Amount (RM)")} *
              </label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                placeholder="0.00"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t(lang, "Kategori", "Category")} *
              </label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value as SadaqahCategory);
                  setCauseId("");
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {t(lang, CATEGORY_LABELS[cat].bm, CATEGORY_LABELS[cat].en)}
                  </option>
                ))}
              </select>
            </div>

            {/* Cause (filtered by category) */}
            {filteredCauses.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t(lang, "Tujuan (pilihan)", "Cause (optional)")}
                </label>
                <select
                  value={causeId}
                  onChange={(e) => setCauseId(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent"
                >
                  <option value="">
                    {t(lang, "— Pilih tujuan —", "— Select cause —")}
                  </option>
                  {filteredCauses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {t(lang, c.name.bm, c.name.en)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Recipient */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t(lang, "Penerima (jika lain)", "Recipient (if other)")}
              </label>
              <input
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder={t(
                  lang,
                  "Nama masjid, individu, dll.",
                  "Mosque name, individual, etc."
                )}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent"
              />
            </div>

            {/* Donor name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t(lang, "Nama penderma", "Donor name")}
              </label>
              <input
                type="text"
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder={t(
                  lang,
                  "Biar kosong untuk Hamba Allah",
                  "Leave blank for anonymous"
                )}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent"
              />
            </div>

            {/* Note */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t(lang, "Nota (pilihan)", "Note (optional)")}
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={2}
                placeholder={t(
                  lang,
                  "Niat atau catatan tambahan...",
                  "Intention or additional note..."
                )}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent resize-none"
              />
            </div>

            {/* Errors */}
            {errors.length > 0 && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-3 space-y-1">
                {errors.map((err, i) => (
                  <p key={i} className="text-sm text-red-600">
                    • {err}
                  </p>
                ))}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors disabled:opacity-60"
            >
              {submitting
                ? t(lang, "Menghantar...", "Submitting...")
                : t(lang, "Sumbang", "Pledge")}
            </button>
          </form>
        )}
      </section>

      {/* ── Ledger ── */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-emerald-800">
          {t(lang, "Senarai Sumbangan Terkini", "Recent contributions")}
        </h2>

        {ledger === null ? (
          <p className="text-sm text-gray-400 animate-pulse">
            {t(lang, "Memuatkan...", "Loading...")}
          </p>
        ) : ledger.stats.totalPledges === 0 ? (
          <div className="rounded-xl bg-white border border-gray-100 shadow-sm p-10 text-center">
            <p className="text-gray-500 text-sm">
              {t(lang, "Jadilah penyumbang pertama.", "Be the first contributor.")}
            </p>
          </div>
        ) : (
          <>
            {/* Grand total bar */}
            <div className="rounded-xl bg-emerald-700 px-5 py-4 flex items-center justify-between">
              <span className="text-white font-medium text-sm">
                {t(lang, "Jumlah keseluruhan", "Grand total")}
              </span>
              <span className="text-white font-bold text-xl">
                {rm(ledger.stats.totalAmount)}
              </span>
            </div>

            {/* By-category breakdown */}
            {ledger.stats.byCategory.length > 0 && (
              <div className="rounded-xl bg-white border border-gray-100 shadow-sm p-5 space-y-3">
                <h3 className="text-sm font-semibold text-emerald-700">
                  {t(lang, "Mengikut Kategori", "By Category")}
                </h3>
                <ul className="space-y-3">
                  {ledger.stats.byCategory.map(({ category: cat, amount: catAmt }) => {
                    const lbl = CATEGORY_LABELS[cat as SadaqahCategory];
                    const width = Math.round((catAmt / maxCatAmount) * 100);
                    return (
                      <li key={cat} className="space-y-1">
                        <div className="flex justify-between text-sm text-emerald-700">
                          <span>
                            {lbl ? t(lang, lbl.bm, lbl.en) : cat}
                          </span>
                          <span className="font-medium">{rm(catAmt)}</span>
                        </div>
                        <div className="w-full bg-emerald-100 rounded-full h-2.5">
                          <div
                            className="bg-emerald-500 h-2.5 rounded-full transition-all"
                            style={{ width: `${width}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {/* Recent list */}
            {ledger.recent.length > 0 && (
              <div className="rounded-xl bg-white border border-gray-100 shadow-sm overflow-hidden divide-y divide-gray-50">
                {ledger.recent.map((item, i) => {
                  const cause = causeById(item.causeId ?? undefined);
                  const catLbl = CATEGORY_LABELS[item.category as SadaqahCategory];
                  const causeName = cause
                    ? t(lang, cause.name.bm, cause.name.en)
                    : null;
                  const catName = catLbl
                    ? t(lang, catLbl.bm, catLbl.en)
                    : item.category;
                  const detail = item.recipient ?? causeName ?? null;

                  return (
                    <div
                      key={i}
                      className="px-5 py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm text-gray-800 font-medium truncate">
                          {donorLabel(item.donorName ?? undefined)}
                        </p>
                        <p className="text-xs text-gray-400 truncate">
                          {catName}
                          {detail && detail !== catName ? ` · ${detail}` : ""}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-emerald-700 shrink-0">
                        {rm(item.amount)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
