"use client";

import { LangProvider } from "@/lib/i18n";
import Wizard from "@/components/Wizard";

export default function KiraPage() {
  return (
    <LangProvider>
      <Wizard />
    </LangProvider>
  );
}
