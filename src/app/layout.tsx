import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { auth } from "@/lib/auth/auth";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://faraid.megu.my"),
  title: {
    default: "KiraFaraid — Kalkulator Faraid Malaysia",
    template: "%s — KiraFaraid",
  },
  description:
    "Kira pembahagian harta pusaka Islam dengan tepat mengikut mazhab Syafie dan amalan e-Faraid JAKIM. Privasi terjaga — pengiraan dilakukan di peranti anda.",
  openGraph: {
    type: "website",
    locale: "ms_MY",
    siteName: "KiraFaraid",
    url: "https://faraid.megu.my",
    title: "KiraFaraid — Kalkulator Faraid Malaysia",
    description:
      "Kira pembahagian harta pusaka Islam dengan tepat mengikut mazhab Syafie dan amalan e-Faraid JAKIM. Privasi terjaga — pengiraan dilakukan di peranti anda.",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "KiraFaraid — Kalkulator Faraid Malaysia",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "KiraFaraid — Kalkulator Faraid Malaysia",
    description:
      "Kira pembahagian harta pusaka Islam dengan tepat mengikut mazhab Syafie dan amalan e-Faraid JAKIM. Privasi terjaga — pengiraan dilakukan di peranti anda.",
    images: ["/og.png"],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();
  return (
    <html
      lang="ms"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-800">
        <Providers>
          <Nav loggedIn={!!session?.user} />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
