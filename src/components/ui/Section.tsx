import type { ReactNode } from "react";

type Tone = "ivory" | "sand" | "white";

const TONE_BG: Record<Tone, string> = {
  ivory: "bg-[var(--kf-ivory)]",
  sand: "bg-[var(--kf-sand)]",
  white: "bg-[var(--kf-white)]",
};

export default function Section({
  title,
  subtitle,
  pattern = false,
  tone = "ivory",
  className = "",
  children,
}: {
  title?: string;
  subtitle?: string;
  pattern?: boolean;
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`relative ${TONE_BG[tone]} ${pattern ? "kf-pattern-bg" : ""} ${className}`}>
      <div className="relative max-w-5xl mx-auto px-4 py-12">
        {(title || subtitle) && (
          <div className="mb-8 space-y-2">
            {title && (
              <h2 className="text-2xl font-bold text-[var(--kf-emerald-deep)]">{title}</h2>
            )}
            {subtitle && (
              <p className="text-sm text-[var(--kf-olive)] leading-relaxed">{subtitle}</p>
            )}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
