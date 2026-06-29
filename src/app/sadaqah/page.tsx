"use client";

import { Suspense } from "react";
import { LangProvider } from "@/lib/i18n";
import Sadaqah from "@/components/Sadaqah";

export default function SadaqahPage() {
  return (
    <LangProvider>
      <Suspense>
        <Sadaqah />
      </Suspense>
    </LangProvider>
  );
}
