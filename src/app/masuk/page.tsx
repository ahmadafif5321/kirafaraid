import AuthCard from "@/components/auth/AuthCard";

export const metadata = { title: "Log Masuk — KiraFaraid" };

export default function MasukPage() {
  return <AuthCard mode="login" googleEnabled={!!process.env.AUTH_GOOGLE_ID} />;
}
