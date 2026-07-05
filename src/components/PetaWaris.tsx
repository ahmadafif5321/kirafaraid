"use client";

// Peta Waris — the signature "family map" of a faraid result.
//
// The deceased sits in the centre; heirs fan out into generational tiers, each
// node a tappable card showing who they are, their fraction and their RM share.
// Selecting a node bubbles its key up so the parent can scroll to the matching
// explanation. All grouping/formatting lives in the pure mapper (petaWaris.ts);
// this file is presentation only.

import type { FaraidInput, FaraidResult } from "@/lib/faraid/types";
import { sharesToTiers, type PetaNode, type PetaTier } from "@/lib/faraid/petaWaris";
import { rm } from "@/lib/format";
import { useLang, t } from "@/lib/i18n";

interface PetaWarisProps {
  input: FaraidInput;
  result: FaraidResult;
  /** Currently highlighted heir key (drives the selected outline). */
  selectedKey?: string | null;
  /** Fired when a live heir node is tapped — parent scrolls to its explanation. */
  onSelect?: (key: string) => void;
}

// Gold accent for the fraction, with a hard fallback so the map still reads
// correctly if the --kf-gold var (shipped separately) has not loaded yet.
const GOLD = "var(--kf-gold, #b8860b)";

export default function PetaWaris({ input, result, selectedKey, onSelect }: PetaWarisProps) {
  const { lang } = useLang();
  const tiers = sharesToTiers(input, result);

  // Screen-reader alternative: a flat sentence per tier so the map is not a
  // wall of unlabelled buttons to assistive tech.
  const srSummary = tiers
    .map((tier) => {
      const label = t(lang, tier.labelBm, tier.labelEn);
      const parts = tier.nodes.map((node) => {
        const name = t(lang, node.labelBm, node.labelEn);
        if (node.isDeceased) return name;
        return `${name}${node.count > 1 ? ` ×${node.count}` : ""} ${node.fractionText}, ${rm(node.amount)}`;
      });
      return `${label}: ${parts.join("; ")}.`;
    })
    .join(" ");

  return (
    <div className="kf-peta w-full">
      <p className="sr-only">
        {t(lang, "Peta Waris — ", "Heir map — ")}
        {srSummary}
      </p>

      <div aria-hidden="true" className="flex flex-col items-center">
        {tiers.map((tier, i) => (
          <TierRow
            key={tier.id}
            tier={tier}
            index={i}
            isLast={i === tiers.length - 1}
            lang={lang}
            selectedKey={selectedKey}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}

function TierRow({
  tier,
  index,
  isLast,
  lang,
  selectedKey,
  onSelect,
}: {
  tier: PetaTier;
  index: number;
  isLast: boolean;
  lang: "bm" | "en";
  selectedKey?: string | null;
  onSelect?: (key: string) => void;
}) {
  return (
    <div
      className="kf-reveal flex flex-col items-center w-full"
      style={{ animationDelay: `${index * 90}ms` }}
    >
      <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-emerald-700/70 mb-2">
        {t(lang, tier.labelBm, tier.labelEn)}
      </p>

      <div className="flex flex-wrap items-stretch justify-center gap-2.5 sm:gap-3">
        {tier.nodes.map((node) => (
          <NodeCard
            key={node.key}
            node={node}
            lang={lang}
            selected={!node.isDeceased && selectedKey === node.key}
            onSelect={onSelect}
          />
        ))}
      </div>

      {/* Thin vertical connector down to the next tier. */}
      {!isLast && <span aria-hidden="true" className="my-2 h-5 w-px bg-emerald-200" />}
    </div>
  );
}

function NodeCard({
  node,
  lang,
  selected,
  onSelect,
}: {
  node: PetaNode;
  lang: "bm" | "en";
  selected: boolean;
  onSelect?: (key: string) => void;
}) {
  const label = t(lang, node.labelBm, node.labelEn);

  // The deceased is a passive anchor: dashed, sand-tinted, not interactive.
  if (node.isDeceased) {
    return (
      <div
        className="flex min-h-[44px] min-w-[92px] flex-col items-center justify-center rounded-xl border border-dashed border-amber-300 bg-amber-50/60 px-3 py-2.5 text-center"
      >
        <span className="text-2xl leading-none" aria-hidden="true">{node.emoji}</span>
        <span className="mt-1 text-xs font-semibold text-amber-800/90">{label}</span>
      </div>
    );
  }

  const ariaLabel = `${label}, ${node.fractionText}, ${rm(node.amount)}`;

  return (
    <button
      type="button"
      onClick={() => onSelect?.(node.key)}
      aria-label={ariaLabel}
      aria-pressed={selected}
      className={[
        "kf-focus relative flex min-h-[44px] min-w-[92px] flex-col items-center justify-start",
        "rounded-xl border bg-white px-3 py-2.5 text-center shadow-sm transition-colors",
        selected
          ? "border-transparent bg-emerald-50/70 ring-2 ring-offset-1"
          : "border-gray-100 hover:border-emerald-200 hover:bg-emerald-50/40",
      ].join(" ")}
      style={selected ? { boxShadow: `0 0 0 2px ${GOLD}` } : undefined}
    >
      {/* Count badge */}
      {node.count > 1 && (
        <span className="absolute -right-1.5 -top-1.5 rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white shadow-sm">
          ×{node.count}
        </span>
      )}

      <span className="text-2xl leading-none" aria-hidden="true">{node.emoji}</span>
      <span className="mt-1 text-xs font-semibold leading-snug text-gray-800">{label}</span>

      <span className="mt-1 text-sm font-bold leading-none text-emerald-700">{rm(node.amount)}</span>

      <span className="mt-1 text-[11px] leading-none">
        <span className="font-semibold" style={{ color: GOLD }}>{node.fractionText}</span>
        {node.percentText && <span className="text-gray-400"> · {node.percentText}</span>}
      </span>

      {node.count > 1 && (
        <span className="mt-1 text-[10px] leading-none text-gray-400">
          {t(lang, "seorang", "each")}: {rm(node.amountEach)}
        </span>
      )}
    </button>
  );
}
