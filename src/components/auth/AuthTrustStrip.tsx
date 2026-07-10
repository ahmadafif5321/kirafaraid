"use client";
import { useLang, t } from "@/lib/i18n";

// Copy reused verbatim from the homepage "Kenapa boleh dipercayai" trust
// section (privacy, early-guide points) and from the existing privacy page /
// register consent copy (AES-256-GCM, PDPA) — no new claims invented here.
const AUTH_TRUST_ITEMS = [
  {
    bm: "Data disulitkan",
    en: "Data encrypted",
    descBm: "Maklumat akaun disimpan dengan penyulitan AES-256-GCM, mengikut Akta Perlindungan Data Peribadi (PDPA).",
    descEn: "Account information is stored with AES-256-GCM encryption, under the Personal Data Protection Act (PDPA).",
  },
  {
    bm: "Privasi terjaga",
    en: "Privacy protected",
    descBm: "Kiraan tanpa akaun berlaku sepenuhnya di peranti anda — tiada data dihantar ke pelayan.",
    descEn: "Calculations without an account run entirely on your device — no data is sent to any server.",
  },
  {
    bm: "Panduan awal, bukan nasihat undang-undang",
    en: "An early guide, not legal advice",
    descBm: "Sahkan keputusan rasmi dengan pihak berautoriti atau profesional faraid.",
    descEn: "Confirm the official distribution with an authority or a faraid professional.",
  },
] as const;

export default function AuthTrustStrip() {
  const { lang } = useLang();
  return (
    <div className="space-y-2.5 px-2">
      {AUTH_TRUST_ITEMS.map((item) => (
        <div key={item.bm} className="flex items-start gap-2">
          <span
            aria-hidden="true"
            className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[var(--kf-emerald)]"
          />
          <p className="text-xs leading-relaxed text-[var(--kf-olive)]">
            <span className="font-medium text-[var(--kf-charcoal)]">{t(lang, item.bm, item.en)}.</span>{" "}
            {t(lang, item.descBm, item.descEn)}
          </p>
        </div>
      ))}
    </div>
  );
}
