import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-slate-100 border-t border-slate-200">
      <div className="max-w-5xl mx-auto px-4 py-8 text-center space-y-4">
        <p className="text-slate-600 text-sm leading-relaxed">
          Aplikasi ini panduan sahaja. Untuk pembahagian rasmi, sila sahkan dengan{" "}
          <strong className="font-semibold text-slate-700">
            Mahkamah Syariah / Amanah Raya / pegawai faraid
          </strong>
          .
        </p>
        <p className="text-slate-500 text-sm leading-relaxed">
          This application is for guidance only. For official distribution, please verify with
          the{" "}
          <strong className="font-semibold text-slate-600">
            Syariah Court / Amanah Raya / a faraid officer
          </strong>
          .
        </p>

        <nav
          aria-label="Maklumat"
          className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-3 border-t border-slate-200 text-xs"
        >
          <Link
            href="/metodologi"
            className="text-slate-500 hover:text-slate-700 underline underline-offset-2"
          >
            Metodologi
          </Link>
          <Link
            href="/penafian"
            className="text-slate-500 hover:text-slate-700 underline underline-offset-2"
          >
            Penafian
          </Link>
          <Link
            href="/privasi"
            className="text-slate-500 hover:text-slate-700 underline underline-offset-2"
          >
            Privasi
          </Link>
        </nav>

        <p className="text-slate-400 text-xs pt-3 border-t border-slate-200">
          Mengikut mazhab Syafie, diselaraskan dengan amalan e-Faraid JAKIM.
          <span className="mx-2 hidden sm:inline">&bull;</span>
          <br className="sm:hidden" />
          Following the Shafi&apos;i school, aligned with JAKIM e-Faraid practice.
        </p>
      </div>
    </footer>
  );
}
