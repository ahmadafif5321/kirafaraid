// Public analytics page — server component, BM default, no chart library.
import Link from "next/link";
import { getStats } from "@/lib/db";
import { heirLabel } from "@/lib/faraid/explain";
import { getSadaqahStats } from "@/lib/sadaqah/store";
import { CATEGORY_LABELS } from "@/lib/sadaqah/causes";
import type { SadaqahCategory } from "@/lib/sadaqah/types";
import { rm } from "@/lib/format";

export const revalidate = 300; // ISR: refresh every 5 minutes

export default async function StatistikPage() {
  const stats = await getStats();
  const hasData = stats.totalCases > 0;
  const maxBucketCount = Math.max(...stats.byBucket.map((b) => b.count), 1);
  const sadaqahStats = await getSadaqahStats();
  const maxSadaqahAmount = Math.max(
    ...sadaqahStats.byCategory.map((b) => b.amount),
    1
  );

  return (
    <div className="min-h-screen bg-emerald-50 py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-8">

        {/* Header */}
        <header>
          <h1 className="text-3xl font-bold text-emerald-800">
            Statistik Pusaka Malaysia
          </h1>
          <p className="mt-2 text-sm text-emerald-600">
            Data tanpa nama daripada pengiraan faraid sebenar.
          </p>
        </header>

        {!hasData ? (
          /* Empty state */
          <div className="rounded-2xl bg-white border border-emerald-100 shadow-sm p-10 text-center space-y-4">
            <p className="text-emerald-700 text-lg font-medium">
              Belum ada data — jadilah yang pertama!
            </p>
            <Link
              href="/kira"
              className="inline-block px-6 py-2 rounded-full bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 transition-colors"
            >
              Kira Faraid Sekarang
            </Link>
          </div>
        ) : (
          <>
            {/* Total cases */}
            <div className="rounded-2xl bg-white border border-emerald-100 shadow-sm p-6">
              <p className="text-xs text-emerald-500 uppercase tracking-widest font-semibold">
                Jumlah Pengiraan
              </p>
              <p className="text-5xl font-bold text-emerald-800 mt-1">
                {stats.totalCases.toLocaleString("ms-MY")}
              </p>
              <p className="text-sm text-emerald-400 mt-1">kes direkodkan</p>
            </div>

            {/* By estate bucket */}
            {stats.byBucket.length > 0 && (
              <div className="rounded-2xl bg-white border border-emerald-100 shadow-sm p-6 space-y-4">
                <h2 className="text-lg font-semibold text-emerald-800">
                  Saiz Harta Pusaka
                </h2>
                <ul className="space-y-3">
                  {stats.byBucket.map(({ bucket, count }) => (
                    <li key={bucket} className="space-y-1">
                      <div className="flex justify-between text-sm text-emerald-700">
                        <span>RM {bucket}</span>
                        <span className="font-medium">{count} kes</span>
                      </div>
                      <div className="w-full bg-emerald-100 rounded-full h-2.5">
                        <div
                          className="bg-emerald-500 h-2.5 rounded-full"
                          style={{
                            width: `${Math.round((count / maxBucketCount) * 100)}%`,
                          }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Top heir combinations */}
            {stats.topCombos.length > 0 && (
              <div className="rounded-2xl bg-white border border-emerald-100 shadow-sm p-6 space-y-3">
                <h2 className="text-lg font-semibold text-emerald-800">
                  Kombinasi Waris Teratas
                </h2>
                <ol className="space-y-2">
                  {stats.topCombos.map(({ combo, count }, i) => {
                    const label = combo
                      .split("+")
                      .map((k) => heirLabel(k, "bm"))
                      .join(" + ");
                    return (
                      <li
                        key={combo}
                        className="flex items-center gap-3 text-sm text-emerald-700"
                      >
                        <span className="w-6 h-6 flex items-center justify-center rounded-full bg-emerald-100 text-emerald-600 font-bold text-xs shrink-0">
                          {i + 1}
                        </span>
                        <span className="flex-1 leading-snug">{label}</span>
                        <span className="text-emerald-400 font-medium shrink-0">
                          {count}×
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}

            {/* Feature usage */}
            <div className="rounded-2xl bg-white border border-emerald-100 shadow-sm p-6 space-y-3">
              <h2 className="text-lg font-semibold text-emerald-800">
                Penggunaan Ciri
              </h2>
              <ul className="divide-y divide-emerald-50 text-sm">
                {(
                  [
                    ["Harta Sepencarian", stats.featureUsage.hartaSepencarian],
                    ["Wasiyyah", stats.featureUsage.wasiyyah],
                    ["ʿAwl", stats.featureUsage.awl],
                    ["Radd", stats.featureUsage.radd],
                  ] as [string, number][]
                ).map(([label, value]) => (
                  <li
                    key={label}
                    className="flex justify-between py-2 text-emerald-700"
                  >
                    <span>{label}</span>
                    <span className="font-medium">{value} kes</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {/* Sadaqah totals */}
        <div className="rounded-2xl bg-white border border-emerald-100 shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-semibold text-emerald-800">
            Sumbangan Sedekah
          </h2>
          {sadaqahStats.totalPledges === 0 ? (
            <p className="text-sm text-emerald-400 italic">
              Belum ada sumbangan sedekah direkodkan.
            </p>
          ) : (
            <>
              <div className="flex items-baseline gap-3">
                <p className="text-4xl font-bold text-emerald-800">
                  {rm(sadaqahStats.totalAmount)}
                </p>
                <p className="text-sm text-emerald-400">
                  {sadaqahStats.totalPledges} janji
                </p>
              </div>
              {sadaqahStats.byCategory.length > 0 && (
                <ul className="space-y-3">
                  {sadaqahStats.byCategory.map(({ category, amount }) => {
                    const lbl = CATEGORY_LABELS[category as SadaqahCategory];
                    const width = Math.round((amount / maxSadaqahAmount) * 100);
                    return (
                      <li key={category} className="space-y-1">
                        <div className="flex justify-between text-sm text-emerald-700">
                          <span>{lbl ? lbl.bm : category}</span>
                          <span className="font-medium">{rm(amount)}</span>
                        </div>
                        <div className="w-full bg-emerald-100 rounded-full h-2.5">
                          <div
                            className="bg-emerald-500 h-2.5 rounded-full"
                            style={{ width: `${width}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
