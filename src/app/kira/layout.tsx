import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kira Faraid",
  description:
    "Masukkan waris dan harta pusaka untuk dapatkan pembahagian faraid mengikut mazhab Syafie dan amalan e-Faraid JAKIM. Percuma dan peribadi — pengiraan dilakukan di peranti anda.",
};

export default function KiraLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
