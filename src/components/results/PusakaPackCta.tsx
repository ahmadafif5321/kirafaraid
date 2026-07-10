"use client";

// Pusaka Pack — an honest "coming soon" preview. No fake urgency, no countdowns:
// the button is visibly disabled and announced as such to assistive tech.

import type { Lang } from "@/lib/faraid/explain";
import { t } from "@/lib/i18n";

export default function PusakaPackCta({ lang }: { lang: Lang }) {
  const bullets: [string, string][] = [
    ["Ringkasan penuh (PDF)", "Full summary (PDF)"],
    ["Senarai Harta & Hutang", "Assets & debts list"],
    ["Pelan Perbincangan Keluarga", "Family discussion plan"],
  ];

  return (
    <div className="kf-card">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-[var(--kf-emerald-deep)]">
          {t(lang, "Pusaka Pack — akan datang", "Pusaka Pack — coming soon")}
        </p>
        <span
          className="shrink-0 rounded-full border border-[color-mix(in_srgb,var(--kf-olive)_35%,transparent)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--kf-olive)]"
        >
          {t(lang, "Eksport PDF / Excel — akan datang", "Export PDF / Excel — coming soon")}
        </span>
      </div>

      <ul className="mt-3 space-y-1.5">
        {bullets.map(([bm, en]) => (
          <li
            key={en}
            className="flex items-center gap-2 text-xs text-[var(--kf-olive)]"
          >
            <span aria-hidden="true" className="text-[var(--kf-gold)]">
              ✦
            </span>
            {t(lang, bm, en)}
          </li>
        ))}
      </ul>

      <button
        type="button"
        aria-disabled="true"
        disabled
        className="kf-touch mt-4 w-full cursor-not-allowed rounded-lg border border-[color-mix(in_srgb,var(--kf-olive)_25%,transparent)] bg-[var(--kf-sand)] py-2 text-sm font-semibold text-[var(--kf-olive)]"
      >
        {t(lang, "Akan Datang", "Coming Soon")}
      </button>
    </div>
  );
}
