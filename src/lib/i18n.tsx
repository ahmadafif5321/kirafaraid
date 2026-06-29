"use client";
// Lightweight BM-default language context with an EN toggle, persisted to localStorage.
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import type { Lang } from "./faraid/explain";

const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({
  lang: "bm",
  setLang: () => {},
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("bm");
  useEffect(() => {
    const saved = typeof window !== "undefined" ? (localStorage.getItem("kf-lang") as Lang | null) : null;
    if (saved === "bm" || saved === "en") setLangState(saved);
  }, []);
  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem("kf-lang", l);
    } catch {}
  };
  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

/** Pick a string by current language. */
export const t = (lang: Lang, bm: string, en: string) => (lang === "bm" ? bm : en);
