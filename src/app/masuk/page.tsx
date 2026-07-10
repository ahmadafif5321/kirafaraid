import AuthCard from "@/components/auth/AuthCard";
import AuthTrustStrip from "@/components/auth/AuthTrustStrip";

export const metadata = { title: "Log Masuk" };

export default function MasukPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-[var(--kf-ivory)] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <AuthCard mode="login" googleEnabled={!!process.env.AUTH_GOOGLE_ID} />
        <AuthTrustStrip />
      </div>
    </div>
  );
}
