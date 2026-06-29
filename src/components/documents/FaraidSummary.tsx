import DocumentShell from "./DocumentShell";
import { rm } from "@/lib/format";
import type { FaraidDocVM } from "@/lib/documents/faraidDoc";

export default function FaraidSummary({
  vm,
  ownerName,
  ownerIc,
  refNo,
  date,
}: {
  vm: FaraidDocVM;
  ownerName?: string;
  ownerIc?: string;
  refNo?: string;
  date?: Date;
}) {
  return (
    <DocumentShell
      title="Ringkasan Pembahagian Faraid"
      refNo={refNo}
      date={date}
      parties={[
        { label: "Nama si mati", value: ownerName ?? "—" },
        { label: "No. Kad Pengenalan", value: ownerIc ?? "—" },
      ]}
    >
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b-2 border-gray-300 text-left">
            <th className="py-2 font-semibold">Waris</th>
            <th className="font-semibold">Hubungan</th>
            <th className="font-semibold">Bahagian</th>
            <th className="text-right font-semibold">Jumlah (RM)</th>
          </tr>
        </thead>
        <tbody>
          {vm.rows.map((r, i) => (
            <tr key={i} className="border-b border-gray-100">
              <td className="py-1.5">{r.name}</td>
              <td>{r.relationLabel}</td>
              <td>{r.fraction}</td>
              <td className="text-right">{rm(r.amount)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-gray-400 font-bold">
            <td className="py-2" colSpan={3}>
              Jumlah Harta
            </td>
            <td className="text-right">{rm(vm.estate)}</td>
          </tr>
        </tfoot>
      </table>

      {(vm.awl || vm.radd || vm.notes.length > 0) && (
        <div className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-900 print:bg-transparent print:p-0">
          {vm.awl && <p>• Kes ʿAwl: jumlah bahagian tetap melebihi 1, dikecilkan secara berkadar.</p>}
          {vm.radd && <p>• Kes Radd: lebihan dikembalikan kepada waris (kecuali pasangan).</p>}
          {vm.notes.map((n, i) => (
            <p key={i}>• {n}</p>
          ))}
        </div>
      )}

      {vm.rows.some((r) => r.shared) && (
        <p className="mt-2 text-[11px] text-gray-500">
          · Jumlah yang ditunjukkan ialah bahagian bagi setiap seorang waris.
        </p>
      )}
    </DocumentShell>
  );
}
