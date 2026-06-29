// Admin analytics view — gated by ?key=<ADMIN_KEY>
// Server component; reads env at request time, never exposes the key to the client.
import { getStats, getRecentCounts } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const reqKey = typeof params.key === "string" ? params.key : undefined;
  const adminKey = process.env.ADMIN_KEY;

  // Fail-closed: if ADMIN_KEY is unset, deny all access
  if (!adminKey || reqKey !== adminKey) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-500 text-lg font-medium">Akses ditolak.</p>
      </div>
    );
  }

  const [stats, dailyCounts] = await Promise.all([
    getStats(),
    getRecentCounts(7),
  ]);

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-8">

        <header className="border-b border-slate-200 pb-4">
          <h1 className="text-2xl font-bold text-slate-800">Admin — KiraFaraid</h1>
          <p className="text-sm text-slate-400 mt-1">Paparan dalaman. Jangan kongsi URL ini.</p>
        </header>

        {/* Summary counts */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {(
            [
              ["Jumlah Kes", stats.totalCases],
              ["Harta Sepencarian", stats.featureUsage.hartaSepencarian],
              ["Wasiyyah", stats.featureUsage.wasiyyah],
              ["ʿAwl / Radd", stats.featureUsage.awl + stats.featureUsage.radd],
            ] as [string, number][]
          ).map(([label, value]) => (
            <div
              key={label}
              className="rounded-xl bg-white border border-slate-100 shadow-sm p-4"
            >
              <p className="text-xs text-slate-400 uppercase tracking-wide">{label}</p>
              <p className="text-3xl font-bold text-slate-800 mt-1">{value}</p>
            </div>
          ))}
        </div>

        {/* By estate bucket */}
        <div className="rounded-xl bg-white border border-slate-100 shadow-sm p-5 space-y-3">
          <h2 className="font-semibold text-slate-700">Kes Mengikut Saiz Harta</h2>
          {stats.byBucket.length === 0 ? (
            <p className="text-sm text-slate-400">Tiada data.</p>
          ) : (
            <table className="w-full text-sm text-slate-600">
              <thead>
                <tr className="text-left text-xs text-slate-400 uppercase tracking-wide border-b border-slate-100">
                  <th className="pb-2 font-medium">Julat (RM)</th>
                  <th className="pb-2 font-medium text-right">Kes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {stats.byBucket.map(({ bucket, count }) => (
                  <tr key={bucket}>
                    <td className="py-1.5">{bucket}</td>
                    <td className="py-1.5 text-right font-medium">{count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Top heir combos */}
        <div className="rounded-xl bg-white border border-slate-100 shadow-sm p-5 space-y-3">
          <h2 className="font-semibold text-slate-700">Kombinasi Waris Teratas (maks 8)</h2>
          {stats.topCombos.length === 0 ? (
            <p className="text-sm text-slate-400">Tiada data.</p>
          ) : (
            <table className="w-full text-sm text-slate-600">
              <thead>
                <tr className="text-left text-xs text-slate-400 uppercase tracking-wide border-b border-slate-100">
                  <th className="pb-2 font-medium">Kombinasi (kunci)</th>
                  <th className="pb-2 font-medium text-right">Kes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {stats.topCombos.map(({ combo, count }) => (
                  <tr key={combo}>
                    <td className="py-1.5 font-mono text-xs break-all">{combo}</td>
                    <td className="py-1.5 text-right font-medium">{count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Recent daily counts */}
        <div className="rounded-xl bg-white border border-slate-100 shadow-sm p-5 space-y-3">
          <h2 className="font-semibold text-slate-700">Kes Harian (7 hari lepas)</h2>
          {dailyCounts.length === 0 ? (
            <p className="text-sm text-slate-400">Tiada data.</p>
          ) : (
            <table className="w-full text-sm text-slate-600">
              <thead>
                <tr className="text-left text-xs text-slate-400 uppercase tracking-wide border-b border-slate-100">
                  <th className="pb-2 font-medium">Tarikh</th>
                  <th className="pb-2 font-medium text-right">Kes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {dailyCounts.map(({ day, count }) => (
                  <tr key={day}>
                    <td className="py-1.5">{day}</td>
                    <td className="py-1.5 text-right font-medium">{count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

      </div>
    </div>
  );
}
