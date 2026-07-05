"use client";

// Penjelasan Setiap Waris — one teaching card per share.
//
// Each card carries the heir emoji (shared with Peta Waris via heirEmoji), heir
// label, its fraction in gold, percentage of the estate, group + per-person RM,
// a thin share strip whose width tracks the share's ratio, and the plain-language
// "why this share" line. Cards get an id anchor (heir-<key>) so the Peta Waris
// can scroll to and briefly highlight the matching heir.

import type { FaraidResult, Share } from "@/lib/faraid/types";
import type { Lang } from "@/lib/faraid/explain";
import { heirLabel, explainShare, fractionText } from "@/lib/faraid/explain";
import { heirEmoji } from "@/lib/faraid/petaWaris";
import { rm } from "@/lib/format";
import { t } from "@/lib/i18n";

// A small, stable palette of emerald tints. Each heir key maps to one tone so a
// heir keeps the same colour across every render (and matches its share strip).
const TINTS = ["#047857", "#059669", "#0d9488", "#0f766e", "#065f46", "#10b981"];

function heirTint(key: string): string {
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return TINTS[hash % TINTS.length];
}

function shareFraction(share: Share, estate: number): number {
  // baitulmal stores an RM amount in `ratio`, so derive from amount when we can.
  return estate > 0 ? share.amount / estate : share.ratio;
}

function percentText(frac: number): string {
  const pct = Math.round(frac * 1000) / 10;
  return `${Number.isInteger(pct) ? pct : pct.toFixed(1)}%`;
}

export default function ShareExplanationsPanel({
  result,
  lang,
  highlightKey,
}: {
  result: FaraidResult;
  lang: Lang;
  /** Heir key to flash with a gold outline (driven by the Peta Waris). */
  highlightKey?: string | null;
}) {
  return (
    <div className="space-y-3">
      {result.shares.map((share) => {
        const frac = shareFraction(share, result.estate);
        const tint = heirTint(share.key);
        const highlighted = highlightKey === share.key;

        return (
          <div
            key={share.key}
            id={`heir-${share.key}`}
            className="kf-card overflow-hidden scroll-mt-24 transition-shadow"
            style={
              highlighted
                ? { boxShadow: "0 0 0 2px var(--kf-gold), var(--kf-shadow-soft)" }
                : undefined
            }
          >
            <div className="flex items-start gap-3">
              <span className="text-2xl leading-none pt-0.5" aria-hidden="true">
                {heirEmoji(share.key)}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="font-semibold text-[var(--kf-charcoal)] text-sm leading-snug">
                    {heirLabel(share.key, lang)}
                    {share.count > 1 && (
                      <span className="ml-1.5 text-xs font-normal text-[var(--kf-olive)]">
                        × {share.count}
                      </span>
                    )}
                  </p>
                  <p className="shrink-0 text-right leading-none">
                    <span
                      className="font-bold text-lg"
                      style={{ color: "var(--kf-gold)" }}
                    >
                      {fractionText(share)}
                    </span>
                    <span className="ml-1.5 text-xs text-[var(--kf-olive)]">
                      {percentText(frac)}
                    </span>
                  </p>
                </div>

                {/* Thin share strip — width tracks the heir's ratio of the estate. */}
                <div className="mt-2 h-1.5 w-full rounded-full bg-[color-mix(in_srgb,var(--kf-olive)_15%,transparent)]">
                  <div
                    className="kf-bar-grow h-full rounded-full"
                    style={{
                      width: `${Math.max(2, Math.min(100, frac * 100))}%`,
                      backgroundColor: tint,
                    }}
                  />
                </div>

                <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-0.5 text-sm">
                  <span className="text-[var(--kf-charcoal)]">
                    <span className="text-xs text-[var(--kf-olive)]">
                      {t(lang, "Jumlah", "Total")}:{" "}
                    </span>
                    <span className="font-semibold">{rm(share.amount)}</span>
                  </span>
                  {share.count > 1 && (
                    <span className="text-[var(--kf-charcoal)]">
                      <span className="text-xs text-[var(--kf-olive)]">
                        {t(lang, "Seorang", "Each")}:{" "}
                      </span>
                      <span className="font-semibold">{rm(share.amountEach)}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {(() => {
              const why = explainShare(share, lang);
              if (!why) return null;
              return (
                <p className="mt-3 border-t border-[color-mix(in_srgb,var(--kf-olive)_18%,transparent)] pt-2.5 text-xs leading-relaxed text-[var(--kf-olive)]">
                  <span aria-hidden="true">💡 </span>
                  {why}
                </p>
              );
            })()}
          </div>
        );
      })}
    </div>
  );
}
