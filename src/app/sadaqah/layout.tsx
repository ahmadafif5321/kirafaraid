import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sedekah",
  description:
    "Cadangan sedekah berdasarkan bahagian pusaka anda — pilih kategori dan penerima, kemudian rekod sumbangan tanpa nama untuk rujukan komuniti.",
};

export default function SadaqahLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
