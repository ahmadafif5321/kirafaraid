"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { LangProvider } from "@/lib/i18n";
import Wizard from "@/components/Wizard";
import { decodeCase } from "@/lib/faraid/shareCase";

function WizardWithParams() {
  const searchParams = useSearchParams();
  // A shared result link (?kes=…) takes priority: restore the inputs and
  // compute immediately. Malformed params decode to null and we start fresh.
  const restored = decodeCase(searchParams.get("kes"));
  if (restored) {
    return <Wizard initialCase={restored} autoCompute />;
  }
  const scenarioId = searchParams.get("senario") ?? undefined;
  return <Wizard scenarioId={scenarioId} />;
}

export default function KiraPage() {
  return (
    <LangProvider>
      {/* useSearchParams must sit under a Suspense boundary so the static
          shell can prerender while the query string is read on the client. */}
      <Suspense fallback={<Wizard />}>
        <WizardWithParams />
      </Suspense>
    </LangProvider>
  );
}
