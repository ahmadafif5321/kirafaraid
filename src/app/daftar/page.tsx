import AuthCard from "@/components/auth/AuthCard";

export const metadata = { title: "Daftar — KiraFaraid" };

export default function DaftarPage() {
  return <AuthCard mode="register" googleEnabled={!!process.env.AUTH_GOOGLE_ID} />;
}
