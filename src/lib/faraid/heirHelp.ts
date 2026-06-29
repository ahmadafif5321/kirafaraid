export const HEIR_HELP: Record<string, { bm: string; en: string }> = {
  grandsons: {
    bm: "Anak lelaki kepada anak lelaki si mati. Contoh: anak lelaki kepada anak lelaki anda yang telah meninggal dunia.",
    en: "A son of the deceased's son. Example: the son of your son who has passed away.",
  },
  granddaughters: {
    bm: "Anak perempuan kepada anak lelaki si mati. Contoh: anak perempuan kepada anak lelaki anda yang telah meninggal.",
    en: "A daughter of the deceased's son.",
  },
  paternalGrandfather: {
    bm: "Bapa kepada bapa si mati (datuk sebelah bapa). Hanya mewarisi jika bapa si mati telah tiada.",
    en: "The deceased's father's father; inherits only if the father has died.",
  },
  paternalGrandmother: {
    bm: "Ibu kepada bapa si mati (nenek sebelah bapa).",
    en: "The deceased's father's mother.",
  },
  maternalGrandmother: {
    bm: "Ibu kepada ibu si mati (nenek sebelah ibu).",
    en: "The deceased's mother's mother.",
  },
  fullBrothers: {
    bm: "Adik-beradik lelaki yang berkongsi ibu DAN bapa yang sama dengan si mati (seibu sebapa).",
    en: "Brothers who share both the same mother and father as the deceased.",
  },
  fullSisters: {
    bm: "Adik-beradik perempuan seibu sebapa (ibu dan bapa yang sama).",
    en: "Sisters who share both parents with the deceased.",
  },
  paternalBrothers: {
    bm: "Adik-beradik lelaki yang berkongsi BAPA sahaja (lain ibu).",
    en: "Brothers who share only the father (different mother).",
  },
  paternalSisters: {
    bm: "Adik-beradik perempuan sebapa sahaja (lain ibu).",
    en: "Sisters who share only the father.",
  },
  maternalSiblings: {
    bm: "Adik-beradik (lelaki atau perempuan) yang berkongsi IBU sahaja (lain bapa).",
    en: "Siblings (any gender) who share only the mother.",
  },
  hartaSepencarian: {
    bm: "Harta yang diperoleh bersama sepanjang perkahwinan. Bahagian pasangan diasingkan dahulu sebelum faraid. Contoh: rumah yang dibeli bersama suami isteri.",
    en: "Property acquired jointly during the marriage; the spouse's share is set aside before faraid.",
  },
  wasiyyah: {
    bm: "Wasiat — pemberian kepada bukan waris, maksimum 1/3 daripada harta.",
    en: "A bequest to a non-heir, capped at one-third of the estate.",
  },
};
