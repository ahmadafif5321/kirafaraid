import { ReactNode } from "react";
import { toHijri } from "@/lib/documents/hijri";

export interface Party {
  label: string;
  value: string;
}

// Shared A4 document frame: letterhead, title, dual date, parties, body slot,
// signature blocks, and the standard disclaimer. Marked `.kf-print` so the
// print stylesheet shows only this and hides the nav/footer.
export default function DocumentShell({
  title,
  refNo,
  date,
  parties = [],
  children,
  signatures = ["Waris / Pemohon", "Saksi 1", "Saksi 2"],
}: {
  title: string;
  refNo?: string;
  date?: Date;
  parties?: Party[];
  children: ReactNode;
  signatures?: string[];
}) {
  const d = date ?? new Date();
  const greg = d.toLocaleDateString("ms-MY", { day: "numeric", month: "long", year: "numeric" });
  const hijri = toHijri(d);

  return (
    <div className="kf-print mx-auto my-8 max-w-[800px] border border-gray-200 bg-white p-10 text-gray-900 shadow-sm print:my-0 print:border-0 print:shadow-none">
      <div className="mb-6 border-b-2 border-emerald-800 pb-4 text-center">
        <div className="text-sm font-semibold tracking-wide text-emerald-800">KiraFaraid</div>
        <h1 className="mt-2 text-xl font-bold uppercase tracking-wide">{title}</h1>
        <div className="mt-1 text-xs text-gray-500">
          {refNo && <span>No. Rujukan: {refNo}&nbsp; · &nbsp;</span>}
          <span>
            {greg} / {hijri}
          </span>
        </div>
      </div>

      {parties.length > 0 && (
        <table className="mb-6 text-sm">
          <tbody>
            {parties.map((p, i) => (
              <tr key={i}>
                <td className="py-0.5 pr-3 align-top font-medium">{p.label}</td>
                <td className="py-0.5">: {p.value || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="text-sm leading-relaxed">{children}</div>

      <div className="mt-12 grid grid-cols-3 gap-6 text-center text-xs">
        {signatures.map((s, i) => (
          <div key={i}>
            <div className="mt-10 border-t border-gray-400 pt-1">{s}</div>
          </div>
        ))}
      </div>

      <p className="mt-10 border-t border-gray-200 pt-3 text-[11px] italic text-gray-500">
        Dokumen panduan, bukan dokumen sah di sisi undang-undang. Sila sahkan dengan peguam syarie /
        Amanah Raya / Mahkamah Syariah.
      </p>
    </div>
  );
}
