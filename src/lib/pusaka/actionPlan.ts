// KiraFaraid — post-calculation action plan.
// Turns a faraid result into a calm, non-alarming checklist of next steps
// in plain Bahasa Melayu Malaysia (with English mirror text).

import type { FaraidInput, FaraidResult } from "../faraid/types";
import type { EstateBreakdown } from "../faraid/estate";

export interface ActionItem {
  id: string;
  priority: "normal" | "important";
  titleBm: string;
  titleEn: string;
  bodyBm: string;
  bodyEn: string;
  ctaLabelBm?: string;
  ctaLabelEn?: string;
  /** internal route, e.g. "/daftar", "/belajar" */
  href?: string;
}

export interface ActionPlanContext {
  input: FaraidInput;
  result: FaraidResult;
  breakdown?: EstateBreakdown | null;
  /** red-flag ids from redFlags module — treated as opaque strings here */
  flagIds?: string[];
  hasAccount?: boolean;
}

const saveHref = (hasAccount: boolean | undefined) => (hasAccount ? "/dokumen" : "/daftar");

export function buildActionPlan(ctx: ActionPlanContext): ActionItem[] {
  const { result, breakdown, flagIds = [], hasAccount } = ctx;
  const hasFlag = (id: string) => flagIds.includes(id);

  const items: ActionItem[] = [
    {
      id: "semak-waris",
      priority: "important",
      titleBm: "Semak semula senarai waris yang layak",
      titleEn: "Recheck the list of eligible heirs",
      bodyBm:
        "Pastikan tiada waris yang tertinggal atau tersilap kira sebelum bahagian ini digunakan.",
      bodyEn:
        "Make sure no eligible heir was left out or miscounted before this breakdown is used.",
    },
    {
      id: "senarai-harta",
      priority: "important",
      titleBm: "Senaraikan semua harta dan hutang si mati",
      titleEn: "List all of the deceased's assets and debts",
      bodyBm: breakdown
        ? "Kemas kini senarai harta dan hutang supaya jumlah bersih yang dibahagikan ini kekal tepat."
        : "Senaraikan harta dan hutang dengan lengkap. Boleh guna Mod Malaysia untuk kira harta bersih terlebih dahulu.",
      bodyEn: breakdown
        ? "Keep the asset and debt list up to date so this net amount stays accurate."
        : "List assets and debts in full. You can use Malaysia Mode to work out the net estate first.",
    },
    {
      id: "sahkan-dokumen",
      priority:
        hasFlag("wasiyyah-capped") || hasFlag("harta-sepencarian") ? "important" : "normal",
      titleBm: "Sahkan wasiat, hibah, atau penama jika ada",
      titleEn: "Confirm any will, hibah, or nominated beneficiaries",
      bodyBm:
        "Semak sama ada terdapat wasiat, hibah, harta sepencarian, atau penama insurans/KWSP yang perlu diambil kira berasingan.",
      bodyEn:
        "Check whether there is a will, hibah, jointly-acquired property, or an insurance/EPF nominee that needs separate handling.",
    },
    {
      id: "bincang-keluarga",
      priority: "normal",
      titleBm: "Bincang dengan waris menggunakan Ringkasan Faraid",
      titleEn: "Discuss with heirs using the Faraid Summary",
      bodyBm: "Kongsi ringkasan ini dengan ahli keluarga supaya semua pihak faham pembahagian.",
      bodyEn: "Share this summary with family members so everyone understands the breakdown.",
      ctaLabelBm: "Jana Ringkasan Faraid",
      ctaLabelEn: "Generate Faraid Summary",
      href: saveHref(hasAccount),
    },
    {
      id: "semakan-profesional",
      priority:
        hasFlag("baitulmal") ||
        hasFlag("net-zero") ||
        hasFlag("wasiyyah-capped") ||
        hasFlag("no-close-heirs") ||
        result.awlApplied ||
        result.raddApplied
          ? "important"
          : "normal",
      titleBm: "Dapatkan semakan pihak berautoriti atau profesional",
      titleEn: "Get it reviewed by an authority or professional",
      bodyBm:
        "Untuk semakan lanjut, rujuk Mahkamah Syariah, pejabat agama, atau amil berdaftar berdekatan anda.",
      bodyEn:
        "For further review, refer to the Syariah Court, the religious affairs office, or a registered amil near you.",
    },
    {
      id: "simpan-ringkasan",
      priority: "normal",
      titleBm: "Simpan atau cetak ringkasan pembahagian",
      titleEn: "Save or print the distribution summary",
      bodyBm: "Simpan kes ini sebagai panduan awal untuk rujukan keluarga kemudian.",
      bodyEn: "Save this case as an initial guide for family reference later.",
      ctaLabelBm: "Simpan kes ini",
      ctaLabelEn: "Save this case",
      href: saveHref(hasAccount),
    },
  ];

  const rank = (item: ActionItem) => (item.priority === "important" ? 0 : 1);
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => rank(a.item) - rank(b.item) || a.index - b.index)
    .map(({ item }) => item);
}
