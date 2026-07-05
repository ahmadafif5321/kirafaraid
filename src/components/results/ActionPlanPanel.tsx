"use client";

// Apa Perlu Dibuat Selepas Ini? — a numbered checklist of next steps.
// Important items carry an emerald number badge; each item may offer one quiet
// CTA link. Precomputed by buildActionPlan(); this panel is presentation only.

import type { ActionItem } from "@/lib/pusaka/actionPlan";
import type { Lang } from "@/lib/faraid/explain";
import { t } from "@/lib/i18n";
import MotionReveal from "@/components/ui/MotionReveal";

export default function ActionPlanPanel({
  items,
  lang,
}: {
  items: ActionItem[];
  lang: Lang;
}) {
  if (items.length === 0) return null;

  return (
    <ol className="space-y-3">
      {items.map((item, i) => {
        const important = item.priority === "important";
        return (
          <MotionReveal as="li" key={item.id} delay={i * 60}>
            <div className="kf-card flex gap-3">
              <span
                className={[
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                  important
                    ? "bg-[var(--kf-emerald)] text-white"
                    : "bg-[var(--kf-mint)] text-[var(--kf-emerald-deep)]",
                ].join(" ")}
              >
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[var(--kf-charcoal)]">
                  {t(lang, item.titleBm, item.titleEn)}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--kf-olive)]">
                  {t(lang, item.bodyBm, item.bodyEn)}
                </p>
                {item.href && item.ctaLabelBm && (
                  <a
                    href={item.href}
                    className="kf-focus kf-touch mt-2 inline-flex items-center gap-1 rounded-lg border border-[var(--kf-emerald)] px-3 py-1.5 text-xs font-semibold text-[var(--kf-emerald)] transition-colors hover:bg-[var(--kf-mint)]"
                  >
                    {t(lang, item.ctaLabelBm, item.ctaLabelEn ?? item.ctaLabelBm)} →
                  </a>
                )}
              </div>
            </div>
          </MotionReveal>
        );
      })}
    </ol>
  );
}
