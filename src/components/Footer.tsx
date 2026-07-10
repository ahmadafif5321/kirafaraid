import Link from "next/link";

const dividerCls = "border-[color-mix(in_srgb,var(--kf-olive)_22%,transparent)]";

export default function Footer() {
  return (
    <footer className={`border-t bg-[var(--kf-sand)] ${dividerCls}`}>
      <div className="max-w-5xl mx-auto px-4 py-8 text-center space-y-4">
        <p className="text-[var(--kf-charcoal)] text-sm leading-relaxed">
          Aplikasi ini panduan sahaja. Untuk pembahagian rasmi, sila sahkan dengan{" "}
          <strong className="font-semibold text-[var(--kf-emerald-deep)]">
            Mahkamah Syariah / Amanah Raya / pegawai faraid
          </strong>
          .
        </p>
        <p className="text-[var(--kf-olive)] text-sm leading-relaxed">
          This application is for guidance only. For official distribution, please verify with
          the{" "}
          <strong className="font-semibold text-[var(--kf-charcoal)]">
            Syariah Court / Amanah Raya / a faraid officer
          </strong>
          .
        </p>

        <nav
          aria-label="Maklumat"
          className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-3 border-t text-xs ${dividerCls}`}
        >
          <Link
            href="/metodologi"
            className="text-[var(--kf-olive)] hover:text-[var(--kf-emerald)] underline underline-offset-2"
          >
            Metodologi
          </Link>
          <Link
            href="/penafian"
            className="text-[var(--kf-olive)] hover:text-[var(--kf-emerald)] underline underline-offset-2"
          >
            Penafian
          </Link>
          <Link
            href="/soalan-lazim"
            className="text-[var(--kf-olive)] hover:text-[var(--kf-emerald)] underline underline-offset-2"
          >
            Soalan Lazim
          </Link>
          <Link
            href="/privasi"
            className="text-[var(--kf-olive)] hover:text-[var(--kf-emerald)] underline underline-offset-2"
          >
            Privasi
          </Link>
        </nav>

        <p
          className={`pt-3 border-t text-xs ${dividerCls}`}
          style={{ color: "color-mix(in srgb, var(--kf-olive) 70%, transparent)" }}
        >
          Mengikut mazhab Syafie, diselaraskan dengan amalan e-Faraid JAKIM.
          <span className="mx-2 hidden sm:inline">&bull;</span>
          <br className="sm:hidden" />
          Following the Shafi&apos;i school, aligned with JAKIM e-Faraid practice.
        </p>
      </div>
    </footer>
  );
}
