// KiraFaraid — one icon system for every place a person, family or institution
// is put on screen (Peta Waris avatars, share cards, homepage scenario badges).
//
// Deliberately not emoji: a single monoline family so the tool reads as a serious
// Malaysian faraid instrument, not a chat app. Every glyph shares the same 24px
// grid, 1.6 stroke, round caps and `currentColor` so it inherits the surrounding
// text colour — which also means it survives the results print path (kf-print-plain
// forces text to #111 and backgrounds transparent, so the tinted disc drops away
// and the silhouette still prints as a clean black line).

import type { HeirIconKind } from "@/lib/faraid/petaWaris";
import type { ScenarioIconKind } from "@/lib/faraid/scenarios";

// Shared drawing attributes — the "one system" contract. Changing these changes
// every icon at once, on purpose.
const STROKE = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

type GlyphProps = { className?: string; style?: React.CSSProperties };

function Svg({ className, style, children }: GlyphProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      style={style}
      aria-hidden="true"
      focusable="false"
      {...STROKE}
    >
      {children}
    </svg>
  );
}

// ── Single-person silhouettes ──
// Male / female differ only by shoulder width & slope — a subtle cue, never a
// colour, never a caricature.

function PersonMale(props: GlyphProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="8.4" r="3.4" />
      <path d="M5.6 18.6c0-3.4 2.9-5.2 6.4-5.2s6.4 1.8 6.4 5.2" />
    </Svg>
  );
}

function PersonFemale(props: GlyphProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="8.4" r="3.4" />
      <path d="M6.9 18.6c0-3 2.3-4.7 5.1-4.7s5.1 1.7 5.1 4.7" />
    </Svg>
  );
}

function PersonNeutral(props: GlyphProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="8.4" r="3.4" />
      <path d="M6.2 18.6c0-3.2 2.6-4.9 5.8-4.9s5.8 1.7 5.8 4.9" />
    </Svg>
  );
}

// ── Institution (Baitulmal) — pediment, columns, base ──
export function InstitutionGlyph(props: GlyphProps) {
  return <Institution {...props} />;
}

function Institution(props: GlyphProps) {
  return (
    <Svg {...props}>
      <path d="M3.5 10 12 4.6l8.5 5.4" />
      <path d="M6 11v7.4M10 11v7.4M14 11v7.4M18 11v7.4" />
      <path d="M3.5 19.4h17" />
    </Svg>
  );
}

const HEIR_GLYPH: Record<HeirIconKind, (p: GlyphProps) => React.ReactElement> = {
  male: PersonMale,
  female: PersonFemale,
  neutral: PersonNeutral,
  institution: Institution,
};

/**
 * A heir as a tinted disc + monoline silhouette. Used in Peta Waris nodes and in
 * each share-explanation card so the same person reads the same everywhere.
 */
export function HeirAvatar({
  kind,
  size = 32,
  className = "",
}: {
  kind: HeirIconKind;
  size?: number;
  className?: string;
}) {
  const Glyph = HEIR_GLYPH[kind];
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--kf-mint)] text-[var(--kf-emerald-deep)] ${className}`}
      style={{ width: size, height: size }}
    >
      <Glyph style={{ width: Math.round(size * 0.62), height: Math.round(size * 0.62) }} />
    </span>
  );
}

/**
 * The passive "Si Mati" anchor: a plain muted disc, no glyph — the label carries
 * the meaning. Tinted amber to stay distinct from living heirs.
 */
export function DeceasedAvatar({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 rounded-full bg-[color-mix(in_srgb,var(--kf-amber)_16%,transparent)] ring-1 ring-[color-mix(in_srgb,var(--kf-amber)_30%,transparent)] ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

// ── Scenario glyphs (homepage preset cards) — same family, by figure count ──

function ScenarioChild(props: GlyphProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="8.5" r="3" />
      <path d="M6.5 18.6c0-3 2.5-4.6 5.5-4.6s5.5 1.6 5.5 4.6" />
    </Svg>
  );
}

function ScenarioCouple(props: GlyphProps) {
  return (
    <Svg {...props}>
      <circle cx="7" cy="8.6" r="2.5" />
      <path d="M2.8 18.4c0-2.5 1.9-3.8 4.2-3.8s4.2 1.3 4.2 3.8" />
      <circle cx="17" cy="8.6" r="2.5" />
      <path d="M12.8 18.4c0-2.5 1.9-3.8 4.2-3.8s4.2 1.3 4.2 3.8" />
    </Svg>
  );
}

function ScenarioFamily(props: GlyphProps) {
  return (
    <Svg {...props}>
      <circle cx="8.4" cy="8" r="2.8" />
      <path d="M3.6 18.4c0-2.8 2.1-4.3 4.8-4.3s4.8 1.5 4.8 4.3" />
      <circle cx="17" cy="10.6" r="2" />
      <path d="M13.4 18.4c0-2 1.6-3.1 3.6-3.1s3.6 1.1 3.6 3.1" />
    </Svg>
  );
}

function ScenarioPeople(props: GlyphProps) {
  return (
    <Svg {...props}>
      <circle cx="7.5" cy="8" r="2.1" />
      <path d="M4 16.6c.4-2 1.8-3.1 3.5-3.1" />
      <circle cx="16.5" cy="8" r="2.1" />
      <path d="M20 16.6c-.4-2-1.8-3.1-3.5-3.1" />
      <circle cx="12" cy="10.5" r="2.4" />
      <path d="M7.6 19.4c0-2.5 2-3.9 4.4-3.9s4.4 1.4 4.4 3.9" />
    </Svg>
  );
}

const SCENARIO_GLYPH: Record<ScenarioIconKind, (p: GlyphProps) => React.ReactElement> = {
  family: ScenarioFamily,
  couple: ScenarioCouple,
  people: ScenarioPeople,
  child: ScenarioChild,
  institution: Institution,
};

/**
 * A scenario preset's icon inside a tinted circular badge, sized to sit at the
 * same visual weight as the numbered green step circles further down the page.
 */
export function ScenarioBadge({ kind, className = "" }: { kind: ScenarioIconKind; className?: string }) {
  const Glyph = SCENARIO_GLYPH[kind];
  return (
    <span
      aria-hidden="true"
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--kf-mint)] text-[var(--kf-emerald-deep)] ${className}`}
    >
      <Glyph className="h-[22px] w-[22px]" />
    </span>
  );
}
