import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/guard";
import { getOrCreateProfile, listHeirs } from "@/lib/account/profile";
import { getCase } from "@/lib/account/cases";
import { buildFaraidDoc } from "@/lib/documents/faraidDoc";
import FaraidSummary from "@/components/documents/FaraidSummary";
import PrintButton from "@/components/documents/PrintButton";

export default async function FaraidDocPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const profile = await getOrCreateProfile(user.id);
  const c = await getCase(profile.id, id);
  if (!c) notFound();

  const heirs = await listHeirs(profile.id);
  const vm = buildFaraidDoc(c.result, heirs);

  return (
    <div className="py-6">
      <PrintButton />
      <FaraidSummary
        vm={vm}
        ownerName={profile.ownerName}
        ownerIc={profile.ownerIc}
        refNo={c.id.slice(0, 8).toUpperCase()}
        date={new Date(c.createdAt)}
      />
    </div>
  );
}
