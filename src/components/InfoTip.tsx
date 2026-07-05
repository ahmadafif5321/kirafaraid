"use client";
import { useState, useRef, useEffect } from "react";

export default function InfoTip({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent && e.key === "Escape") return setOpen(false);
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onDoc);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onDoc);
    };
  }, [open]);
  return (
    <span ref={ref} className="relative inline-block align-middle">
      <button
        type="button"
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpen((v) => !v); }}
        aria-label="Bantuan"
        aria-expanded={open}
        aria-haspopup="dialog"
        className="ml-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--kf-emerald)_55%,transparent)] text-[10px] font-bold text-[var(--kf-emerald)] transition-colors hover:bg-[var(--kf-mint)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[color-mix(in_srgb,var(--kf-emerald)_35%,transparent)]"
      >
        ?
      </button>
      {open && (
        <span role="tooltip" className="absolute left-0 top-6 z-20 block w-60 max-w-[calc(100vw-2rem)] rounded-[var(--kf-radius-sm)] border border-[color-mix(in_srgb,var(--kf-olive)_25%,transparent)] bg-[var(--kf-white)] p-2.5 text-xs leading-relaxed text-[var(--kf-charcoal)] shadow-[var(--kf-shadow-soft)]">
          {text}
        </span>
      )}
    </span>
  );
}
