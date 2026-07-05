"use client";

// Perkara Yang Perlu Disemak — calm, non-alarming advisories about the result.
// One card per flag, left border coloured by severity. Precomputed by
// detectRedFlags(); this panel is presentation only.

import type { RedFlag, FlagSeverity } from "@/lib/faraid/redFlags";
import type { Lang } from "@/lib/faraid/explain";
import { t } from "@/lib/i18n";

const SEVERITY: Record<FlagSeverity, { border: string; icon: string; bold: boolean }> = {
  important: { border: "var(--kf-amber)", icon: "⚠️", bold: true },
  caution: { border: "var(--kf-gold)", icon: "❕", bold: false },
  info: { border: "var(--kf-olive)", icon: "ℹ️", bold: false },
};

export default function RedFlagsPanel({
  flags,
  lang,
}: {
  flags: RedFlag[];
  lang: Lang;
}) {
  if (flags.length === 0) return null;

  return (
    <div className="space-y-3">
      {flags.map((flag) => {
        const s = SEVERITY[flag.severity];
        return (
          <div
            key={flag.id}
            className="kf-card border-l-4"
            style={{ borderLeftColor: s.border }}
          >
            <p
              className={`text-sm text-[var(--kf-charcoal)] ${s.bold ? "font-bold" : "font-semibold"}`}
            >
              <span aria-hidden="true" className="mr-1.5">
                {s.icon}
              </span>
              {t(lang, flag.titleBm, flag.titleEn)}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--kf-olive)]">
              {t(lang, flag.bodyBm, flag.bodyEn)}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[var(--kf-charcoal)]">
              <span className="font-semibold">
                {t(lang, "Langkah dicadangkan:", "Suggested step:")}
              </span>{" "}
              {t(lang, flag.nextStepBm, flag.nextStepEn)}
            </p>
          </div>
        );
      })}
    </div>
  );
}
