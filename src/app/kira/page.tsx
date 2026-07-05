"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { LangProvider } from "@/lib/i18n";
import Wizard from "@/components/Wizard";

function WizardWithParams() {
  const searchParams = useSearchParams();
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
