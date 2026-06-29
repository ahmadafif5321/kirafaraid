"use client";
import { LangProvider } from "@/lib/i18n";
import { ReactNode } from "react";

export default function Providers({ children }: { children: ReactNode }) {
  return <LangProvider>{children}</LangProvider>;
}
