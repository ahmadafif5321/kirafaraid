import AuthCard from "@/components/auth/AuthCard";
import AuthTrustStrip from "@/components/auth/AuthTrustStrip";

export const metadata = { title: "Daftar" };

export default async function DaftarPage({
  searchParams,
}: {
  searchParams: Promise<{ seed?: string }>;
}) {
  const sp = await searchParams;
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-[var(--kf-ivory)] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <AuthCard mode="register" googleEnabled={!!process.env.AUTH_GOOGLE_ID} seed={sp.seed} />
        <AuthTrustStrip />
      </div>
    </div>
  );
}
