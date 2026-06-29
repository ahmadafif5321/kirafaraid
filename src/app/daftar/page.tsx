import AuthCard from "@/components/auth/AuthCard";

export const metadata = { title: "Daftar — KiraFaraid" };

export default async function DaftarPage({
  searchParams,
}: {
  searchParams: Promise<{ seed?: string }>;
}) {
  const sp = await searchParams;
  return <AuthCard mode="register" googleEnabled={!!process.env.AUTH_GOOGLE_ID} seed={sp.seed} />;
}
