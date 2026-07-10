import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Belajar Faraid",
  description:
    "Istilah dan konsep asas faraid — waris, hijab, asabah dan lain-lain — dihuraikan dalam Bahasa Melayu mudah untuk membantu anda faham sebelum mengira pembahagian pusaka.",
};

export default function BelajarLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
