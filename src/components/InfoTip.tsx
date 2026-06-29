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
        className="ml-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full border border-emerald-400 text-[10px] font-bold text-emerald-600 hover:bg-emerald-50"
      >
        ?
      </button>
      {open && (
        <span role="tooltip" className="absolute left-0 top-6 z-20 block w-60 max-w-[calc(100vw-2rem)] rounded-lg border border-gray-200 bg-white p-2.5 text-xs leading-relaxed text-gray-600 shadow-lg">
          {text}
        </span>
      )}
    </span>
  );
}
