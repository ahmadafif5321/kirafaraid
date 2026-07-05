"use client";

// Bagaimana kiraan ini dibuat — the reasoning trace, rendered as a collapsible
// numbered list. Closed by default with a clear summary row. Steps are
// precomputed by reasoningTrace(); this panel only narrates them.

import type { TraceStep, TraceKind } from "@/lib/faraid/reasoningTrace";
import type { Lang } from "@/lib/faraid/explain";
import { t } from "@/lib/i18n";

const KIND_ICON: Record<TraceKind, string> = {
  context: "📋",
  fardh: "📖",
  asabah: "⚖️",
  awl: "↕️",
  radd: "↩️",
  baitulmal: "🏛️",
};

export default function ReasoningTracePanel({
  steps,
  lang,
}: {
  steps: TraceStep[];
  lang: Lang;
}) {
  if (steps.length === 0) return null;

  return (
    <details className="kf-card group [&_summary::-webkit-details-marker]:hidden">
      <summary className="kf-focus flex cursor-pointer list-none items-center justify-between gap-3">
        <span className="text-sm font-semibold text-[var(--kf-emerald-deep)]">
          {t(
            lang,
            `Lihat langkah kiraan (${steps.length} langkah)`,
            `See the calculation steps (${steps.length} steps)`,
          )}
        </span>
        <span
          aria-hidden="true"
          className="shrink-0 text-[var(--kf-olive)] transition-transform group-open:rotate-180"
        >
          ▾
        </span>
      </summary>

      <ol className="mt-4 space-y-3">
        {steps.map((step, i) => (
          <li key={step.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--kf-mint)] text-xs font-bold text-[var(--kf-emerald-deep)]">
                {i + 1}
              </span>
              {i < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className="mt-1 w-px flex-1 bg-[color-mix(in_srgb,var(--kf-olive)_22%,transparent)]"
                />
              )}
            </div>
            <div className="min-w-0 pb-1">
              <p className="text-sm font-semibold text-[var(--kf-charcoal)]">
                <span aria-hidden="true" className="mr-1.5">
                  {KIND_ICON[step.kind]}
                </span>
                {t(lang, step.titleBm, step.titleEn)}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--kf-olive)]">
                {t(lang, step.bodyBm, step.bodyEn)}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </details>
  );
}
