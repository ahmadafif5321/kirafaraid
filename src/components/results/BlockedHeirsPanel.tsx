"use client";

// Waris Yang Terhalang — heirs the user entered who receive nothing because a
// nearer heir blocks them (hijab). Precomputed by blockedHeirs(); this panel is
// presentation only.

import type { BlockedHeir } from "@/lib/faraid/blockedHeirs";
import type { Lang } from "@/lib/faraid/explain";
import { heirLabel } from "@/lib/faraid/explain";
import { t } from "@/lib/i18n";

export default function BlockedHeirsPanel({
  blocked,
  lang,
}: {
  blocked: BlockedHeir[];
  lang: Lang;
}) {
  if (blocked.length === 0) return null;

  return (
    <div className="kf-card-sand">
      <p className="text-sm leading-relaxed text-[var(--kf-charcoal)]">
        {t(
          lang,
          "Waris berikut telah dimasukkan tetapi tidak menerima bahagian kerana hijab (halangan).",
          "The following heirs were entered but receive no share because of hijab (blocking).",
        )}
      </p>

      <ul className="mt-3 space-y-2.5">
        {blocked.map((heir) => (
          <li key={heir.key} className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--kf-amber)]"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--kf-charcoal)]">
                {heirLabel(heir.key, lang)}
                {heir.count > 1 && (
                  <span className="ml-1.5 text-xs font-normal text-[var(--kf-olive)]">
                    × {heir.count}
                  </span>
                )}
              </p>
              <p className="text-xs leading-relaxed text-[var(--kf-olive)]">
                {t(lang, heir.reasonBm, heir.reasonEn)}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
