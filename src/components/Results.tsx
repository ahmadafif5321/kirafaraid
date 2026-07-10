"use client";

// Keputusan Faraid — the results page. "Modern Amanah" look: ivory context,
// white cards, emerald structure, gold reserved for fractions and key values.
// The engine + pure modules are the single source of truth; this file only
// arranges and narrates what they produced. Peta Waris is the hero: selecting a
// heir there scrolls to and briefly highlights its explanation card below.

import { useCallback, useMemo, useRef, useState } from "react";
import type { FaraidResult, FaraidInput } from "@/lib/faraid/types";
import type { EstateBreakdown } from "@/lib/faraid/estate";
import { rm } from "@/lib/format";
import { useLang, t } from "@/lib/i18n";
import { encodeCase, type ShareCase } from "@/lib/faraid/shareCase";

import { blockedHeirs } from "@/lib/faraid/blockedHeirs";
import { detectRedFlags } from "@/lib/faraid/redFlags";
import { reasoningTrace } from "@/lib/faraid/reasoningTrace";
import { buildActionPlan } from "@/lib/pusaka/actionPlan";

import AnimatedNumber from "@/components/ui/AnimatedNumber";
import GeometricDivider from "@/components/ui/GeometricDivider";
import MotionReveal from "@/components/ui/MotionReveal";
import PetaWaris from "@/components/PetaWaris";
import ShareExplanationsPanel from "@/components/results/ShareExplanationsPanel";
import BlockedHeirsPanel from "@/components/results/BlockedHeirsPanel";
import ReasoningTracePanel from "@/components/results/ReasoningTracePanel";
import RedFlagsPanel from "@/components/results/RedFlagsPanel";
import ActionPlanPanel from "@/components/results/ActionPlanPanel";
import PusakaPackCta from "@/components/results/PusakaPackCta";
import { InstitutionGlyph } from "@/components/ui/HeirAvatar";

interface ResultsProps {
  result: FaraidResult;
  breakdown?: EstateBreakdown | null;
  input?: FaraidInput | null;
  // The full wizard case behind this result, used to build a shareable link.
  shareCase?: ShareCase | null;
  onReset: () => void;
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mb-3 text-base font-bold text-[var(--kf-emerald-deep)]">{children}</h3>
  );
}

export default function Results({ result, breakdown, input, shareCase, onReset }: ResultsProps) {
  const { lang } = useLang();

  // Share-link + print toolbar state. "Salin pautan" copies a /kira?kes=… URL
  // that restores this exact case; "Cetak" opens the browser print dialog.
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleCopyLink = useCallback(async () => {
    if (!shareCase || typeof window === "undefined") return;
    const url = `${window.location.origin}/kira?kes=${encodeCase(shareCase)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable (e.g. insecure context) — leave state unchanged.
    }
  }, [shareCase]);

  const handlePrint = useCallback(() => {
    if (typeof window !== "undefined") window.print();
  }, []);
  const total = useMemo(
    () => result.shares.reduce((sum, s) => sum + s.amount, 0),
    [result.shares],
  );

  // Precompute every derived view once — pure functions off input + result.
  const blocked = useMemo(
    () => (input ? blockedHeirs(input, result) : []),
    [input, result],
  );
  const flags = useMemo(
    () => (input ? detectRedFlags({ input, result, breakdown }) : []),
    [input, result, breakdown],
  );
  const trace = useMemo(
    () => (input ? reasoningTrace(input, result) : []),
    [input, result],
  );
  const actionPlan = useMemo(
    () =>
      input
        ? buildActionPlan({
            input,
            result,
            breakdown,
            flagIds: flags.map((f) => f.id),
            hasAccount: false,
          })
        : [],
    [input, result, breakdown, flags],
  );

  // Peta Waris ↔ explanation card link. Selecting a heir scrolls to its card
  // and flashes a gold outline that fades after ~2s.
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [highlightKey, setHighlightKey] = useState<string | null>(null);
  const clearTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSelect = useCallback((key: string) => {
    setSelectedKey(key);
    setHighlightKey(key);

    const el = typeof document !== "undefined" ? document.getElementById(`heir-${key}`) : null;
    if (el) {
      const reduce =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    }

    if (clearTimer.current) clearTimeout(clearTimer.current);
    clearTimer.current = setTimeout(() => setHighlightKey(null), 2000);
  }, []);

  const sharesReceiving = result.shares.filter((s) => s.key !== "baitulmal").length;
  const hasBaitulmal = result.shares.some((s) => s.key === "baitulmal");

  return (
    <div className="kf-print kf-print-plain mx-auto max-w-2xl space-y-6 px-4 py-6">
      {/* 1 · Header */}
      <MotionReveal className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--kf-emerald-deep)]">
            {t(lang, "Keputusan Faraid", "Faraid Result")}
          </h2>
          <p className="mt-1 text-sm text-[var(--kf-olive)]">
            {t(lang, "Harta bersih", "Net estate")}:{" "}
            <AnimatedNumber
              value={result.estate}
              format={rm}
              className="font-bold text-[var(--kf-charcoal)]"
            />
          </p>
          {breakdown && (
            <p className="mt-0.5 text-xs text-[var(--kf-olive)]">
              {t(lang, "selepas hutang & belanja", "after debts & expenses")}
            </p>
          )}
        </div>
        <button
          onClick={onReset}
          className="print-hide kf-focus kf-touch shrink-0 rounded-lg border border-[var(--kf-emerald)] px-3 py-1.5 text-sm font-medium text-[var(--kf-emerald)] transition-colors hover:bg-[var(--kf-mint)]"
        >
          ↺ {t(lang, "Kira semula", "Recalculate")}
        </button>
      </MotionReveal>

      {/* Share & print toolbar */}
      <div className="print-hide flex flex-wrap gap-2">
        {shareCase && (
          <button
            onClick={handleCopyLink}
            aria-live="polite"
            className={`kf-focus kf-touch inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
              copied
                ? "border-[var(--kf-emerald)] bg-[var(--kf-mint)] text-[var(--kf-emerald-deep)]"
                : "border-[color-mix(in_srgb,var(--kf-olive)_35%,transparent)] text-[var(--kf-olive)] hover:bg-[var(--kf-sand)]"
            }`}
          >
            {copied ? t(lang, "✓ Disalin", "✓ Copied") : t(lang, "Salin pautan", "Copy link")}
          </button>
        )}
        <button
          onClick={handlePrint}
          className="kf-focus kf-touch inline-flex items-center gap-1.5 rounded-lg border border-[color-mix(in_srgb,var(--kf-olive)_35%,transparent)] px-3 py-1.5 text-sm font-medium text-[var(--kf-olive)] transition-colors hover:bg-[var(--kf-sand)]"
        >
          {t(lang, "Cetak", "Print")}
        </button>
      </div>

      {/* Advisory notes from the engine. */}
      {result.notes.length > 0 && (
        <div className="kf-card border-l-4" style={{ borderLeftColor: "var(--kf-amber)" }}>
          <p className="text-sm font-semibold text-[var(--kf-charcoal)]">
            {t(lang, "Makluman Penting", "Important Notices")}
          </p>
          <div className="mt-1.5 space-y-1">
            {result.notes.map((note, i) => (
              <p key={i} className="text-xs leading-relaxed text-[var(--kf-olive)]">
                • {note}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* 2 · Estate breakdown (Malaysia full mode) */}
      {breakdown && (
        <MotionReveal className="kf-card-sand">
          <p className="mb-3 text-sm font-semibold text-[var(--kf-emerald-deep)]">
            {t(
              lang,
              "Pengiraan Harta Bersih (Mod Malaysia)",
              "Net Estate Calculation (Malaysia Mode)",
            )}
          </p>
          <div className="space-y-1.5">
            {breakdown.steps.map((s, i) => {
              const isLast = i === breakdown.steps.length - 1;
              const isDeduction = s.amount < 0;
              return (
                <div
                  key={i}
                  className={`flex justify-between text-sm ${
                    isLast
                      ? "mt-1 border-t border-[color-mix(in_srgb,var(--kf-olive)_25%,transparent)] pt-2 font-semibold"
                      : ""
                  }`}
                >
                  <span className={isLast ? "text-[var(--kf-charcoal)]" : "text-[var(--kf-olive)]"}>
                    {s.label}
                  </span>
                  <span
                    className={
                      isLast
                        ? "text-[var(--kf-emerald-deep)]"
                        : isDeduction
                          ? "text-[var(--kf-amber)]"
                          : "text-[var(--kf-charcoal)]"
                    }
                  >
                    {rm(s.amount)}
                  </span>
                </div>
              );
            })}
          </div>
          {breakdown.wasiyyahCapped && (
            <p className="mt-2 text-xs text-[var(--kf-amber)]">
              ⚠ {t(lang, "Wasiat telah dihadkan kepada 1/3 harta.", "Bequest was capped at 1/3 of the estate.")}
            </p>
          )}
        </MotionReveal>
      )}

      {/* 3 · Peta Waris — the hero */}
      {input && (
        <MotionReveal className="kf-card kf-pattern-bg">
          <SectionHeading>{t(lang, "Peta Waris", "Heir Map")}</SectionHeading>
          <PetaWaris
            input={input}
            result={result}
            selectedKey={selectedKey}
            onSelect={handleSelect}
          />
          <p className="mt-3 text-center text-xs text-[var(--kf-olive)]">
            {t(
              lang,
              "Klik mana-mana waris untuk melihat penjelasan bahagiannya.",
              "Tap any heir to jump to its share explanation.",
            )}
          </p>
        </MotionReveal>
      )}

      {/* 4 · Key summary strip */}
      <MotionReveal className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--kf-mint)] px-3 py-1 text-xs font-semibold text-[var(--kf-emerald-deep)]">
          {t(
            lang,
            `${sharesReceiving} waris menerima bahagian`,
            `${sharesReceiving} heirs receive a share`,
          )}
        </span>
        {result.awlApplied && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--kf-gold)] px-3 py-1 text-xs font-semibold text-[var(--kf-amber)]">
            ⚖ {t(lang, "'Awl dipakai", "'Awl applied")}
          </span>
        )}
        {result.raddApplied && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--kf-gold)] px-3 py-1 text-xs font-semibold text-[var(--kf-emerald)]">
            ↩ {t(lang, "Radd dipakai", "Radd applied")}
          </span>
        )}
        {hasBaitulmal && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[color-mix(in_srgb,var(--kf-olive)_35%,transparent)] px-3 py-1 text-xs font-medium text-[var(--kf-olive)]">
            <InstitutionGlyph className="h-3.5 w-3.5" />
            {t(lang, "Ada bahagian Baitulmal", "Includes Baitulmal")}
          </span>
        )}
      </MotionReveal>

      {/* 5 · Penjelasan Setiap Waris */}
      <MotionReveal>
        <SectionHeading>{t(lang, "Penjelasan Setiap Waris", "Each Heir's Share")}</SectionHeading>
        <ShareExplanationsPanel result={result} lang={lang} highlightKey={highlightKey} />
      </MotionReveal>

      {/* 6 · Waris Yang Terhalang */}
      {blocked.length > 0 && (
        <MotionReveal>
          <SectionHeading>{t(lang, "Waris Yang Terhalang", "Blocked Heirs")}</SectionHeading>
          <BlockedHeirsPanel blocked={blocked} lang={lang} />
        </MotionReveal>
      )}

      {/* 7 · Bagaimana kiraan ini dibuat */}
      {trace.length > 0 && (
        <MotionReveal>
          <SectionHeading>
            {t(lang, "Bagaimana kiraan ini dibuat", "How this was calculated")}
          </SectionHeading>
          <ReasoningTracePanel steps={trace} lang={lang} />
        </MotionReveal>
      )}

      {/* 8 · Perkara Yang Perlu Disemak */}
      {flags.length > 0 && (
        <MotionReveal>
          <SectionHeading>{t(lang, "Perkara Yang Perlu Disemak", "Points to Check")}</SectionHeading>
          <RedFlagsPanel flags={flags} lang={lang} />
        </MotionReveal>
      )}

      {/* 9 · Apa Perlu Dibuat Selepas Ini? */}
      {actionPlan.length > 0 && (
        <MotionReveal>
          <SectionHeading>
            {t(lang, "Apa Perlu Dibuat Selepas Ini?", "What To Do Next")}
          </SectionHeading>
          <ActionPlanPanel items={actionPlan} lang={lang} />
        </MotionReveal>
      )}

      {/* 10 · Total bar */}
      <MotionReveal className="flex items-center justify-between rounded-[var(--kf-radius)] bg-[var(--kf-emerald)] px-5 py-4">
        <span className="text-sm font-medium text-white">
          {t(lang, "Jumlah diagihkan", "Total distributed")}
        </span>
        <AnimatedNumber value={total} format={rm} className="text-xl font-bold text-white" />
      </MotionReveal>

      {/* 11 · CTA section */}
      {input && (
        <MotionReveal className="print-hide kf-card border-2 border-[var(--kf-emerald)]">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-[var(--kf-emerald-deep)]">
                {t(lang, "Simpan kes & jana Ringkasan Pembahagian", "Save this case & generate the summary")}
              </p>
              <p className="mt-0.5 text-xs text-[var(--kf-olive)]">
                {t(
                  lang,
                  "Daftar akaun percuma untuk simpan kes ini, namakan waris, dan jana dokumen untuk dicetak.",
                  "Create a free account to save this case, name the heirs, and generate a printable document.",
                )}
              </p>
            </div>
            <a
              href={`/daftar?seed=${encodeURIComponent(btoa(JSON.stringify(input)))}`}
              className="kf-focus kf-touch inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[var(--kf-emerald)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--kf-emerald-deep)]"
            >
              {t(lang, "Daftar & Jana", "Sign up & Generate")} →
            </a>
          </div>
        </MotionReveal>
      )}

      <MotionReveal className="print-hide">
        <PusakaPackCta lang={lang} />
      </MotionReveal>

      {/* Sadaqah CTA */}
      <MotionReveal className="print-hide kf-card-sand">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-[var(--kf-emerald-deep)]">
              {t(lang, "Ingin sedekahkan sebahagian?", "Give part as sadaqah?")}
            </p>
            <p className="mt-0.5 text-xs text-[var(--kf-olive)]">
              {t(
                lang,
                "Gunakan bahagian anda sebagai titik tolak untuk bersedekah secara sukarela.",
                "Use your share as a starting point for a voluntary sadaqah contribution.",
              )}
            </p>
          </div>
          <a
            href={`/sadaqah?from=faraid&amount=${total}`}
            className="kf-focus kf-touch inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[var(--kf-emerald)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--kf-emerald-deep)]"
          >
            {t(lang, "Pergi ke Sedekah", "Go to Sadaqah")} →
          </a>
        </div>
      </MotionReveal>

      {/* 12 · Disclaimer */}
      <div>
        <GeometricDivider />
        <p className="px-2 text-center text-xs leading-relaxed text-[var(--kf-olive)]">
          {t(
            lang,
            "Kiraan ini adalah panduan sahaja berdasarkan mazhab Syafie selaras dengan amalan JAKIM e-Faraid. Untuk pengesahan dan pembahagian rasmi, sila rujuk pegawai faraid atau mahkamah syariah yang berkenaan.",
            "This calculation is a guide only, based on the Shafi'i school aligned with JAKIM e-Faraid practice. For official confirmation and distribution, please consult a faraid officer or the relevant Syariah court.",
          )}
        </p>
      </div>

      {/* Bottom reset */}
      <button
        onClick={onReset}
        className="print-hide kf-focus kf-touch w-full rounded-[var(--kf-radius)] bg-[var(--kf-emerald)] py-3 font-semibold text-white transition-colors hover:bg-[var(--kf-emerald-deep)]"
      >
        ↺ {t(lang, "Kira semula", "Recalculate")}
      </button>
    </div>
  );
}
