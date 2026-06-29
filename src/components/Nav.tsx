"use client";
import { useState } from "react";
import Link from "next/link";
import { useLang, t } from "@/lib/i18n";
import LangToggle from "./LangToggle";

export default function Nav() {
  const { lang } = useLang();
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/kira", bm: "Kira", en: "Calculate" },
    { href: "/belajar", bm: "Belajar", en: "Learn" },
    { href: "/statistik", bm: "Statistik", en: "Statistics" },
    { href: "/sadaqah", bm: "Sedekah", en: "Sadaqah" },
  ];

  return (
    <header className="bg-emerald-800 shadow-md sticky top-0 z-50">
      <nav className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="text-white font-bold text-xl tracking-tight hover:text-emerald-200 transition-colors"
        >
          KiraFaraid
        </Link>

        {/* Desktop */}
        <div className="hidden sm:flex items-center gap-6">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-emerald-100 hover:text-white text-sm font-medium transition-colors"
            >
              {t(lang, link.bm, link.en)}
            </Link>
          ))}
          <LangToggle />
        </div>

        {/* Mobile hamburger */}
        <button
          className="sm:hidden text-emerald-100 hover:text-white p-2"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Tutup menu" : "Buka menu"}
          aria-expanded={open}
        >
          {open ? (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="sm:hidden bg-emerald-900 px-4 pb-4 flex flex-col gap-1">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-emerald-100 hover:text-white text-sm font-medium py-3 border-b border-emerald-700 last:border-0 transition-colors"
              onClick={() => setOpen(false)}
            >
              {t(lang, link.bm, link.en)}
            </Link>
          ))}
          <div className="pt-3">
            <LangToggle />
          </div>
        </div>
      )}
    </header>
  );
}
