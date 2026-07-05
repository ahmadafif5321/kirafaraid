// KiraFaraid — heir labels, glossary and "why this share" explanations (BM + EN).
import type { Share, ShareReason } from "./types";

export type Lang = "bm" | "en";

export const HEIR_LABELS: Record<string, { bm: string; en: string; ar?: string }> = {
  husband: { bm: "Suami", en: "Husband", ar: "زوج" },
  wife: { bm: "Isteri", en: "Wife", ar: "زوجة" },
  son: { bm: "Anak lelaki", en: "Son", ar: "ابن" },
  daughter: { bm: "Anak perempuan", en: "Daughter", ar: "بنت" },
  father: { bm: "Bapa", en: "Father", ar: "أب" },
  mother: { bm: "Ibu", en: "Mother", ar: "أم" },
  grandfather: { bm: "Datuk (sebelah bapa)", en: "Paternal grandfather", ar: "جد" },
  grandmother: { bm: "Nenek", en: "Grandmother", ar: "جدة" },
  grandson: { bm: "Cucu lelaki (anak kpd anak lelaki)", en: "Grandson (through son)", ar: "ابن الابن" },
  granddaughter: { bm: "Cucu perempuan (anak kpd anak lelaki)", en: "Granddaughter (through son)", ar: "بنت الابن" },
  fullBrother: { bm: "Saudara lelaki seibu sebapa", en: "Full brother", ar: "أخ شقيق" },
  fullSister: { bm: "Saudara perempuan seibu sebapa", en: "Full sister", ar: "أخت شقيقة" },
  paternalBrother: { bm: "Saudara lelaki sebapa", en: "Paternal brother", ar: "أخ لأب" },
  paternalSister: { bm: "Saudara perempuan sebapa", en: "Paternal sister", ar: "أخت لأب" },
  maternalSibling: { bm: "Saudara seibu", en: "Maternal sibling", ar: "أخ/أخت لأم" },
  baitulmal: { bm: "Baitulmal", en: "Public treasury (Baitulmal)" },
};

const REASONS: Record<ShareReason, { bm: string; en: string }> = {
  "spouse-with-descendant": {
    bm: "Pasangan menerima bahagian yang lebih kecil kerana si mati mempunyai keturunan (anak/cucu).",
    en: "The spouse takes the smaller fixed share because the deceased left descendants.",
  },
  "spouse-no-descendant": {
    bm: "Pasangan menerima bahagian yang lebih besar kerana si mati tiada keturunan.",
    en: "The spouse takes the larger fixed share because there are no descendants.",
  },
  "father-fardh-with-male-descendant": {
    bm: "Bapa menerima 1/6 tetap kerana ada keturunan lelaki (anak/cucu lelaki) yang mengambil baki.",
    en: "The father takes a fixed 1/6 because a male descendant takes the residue.",
  },
  "father-fardh-plus-residue": {
    bm: "Bapa menerima 1/6 tetap dan juga baki harta kerana keturunan hanya perempuan.",
    en: "The father takes a fixed 1/6 plus the residue, since the descendants are only female.",
  },
  "father-asabah": {
    bm: "Bapa mengambil baki (asabah) kerana tiada keturunan.",
    en: "The father takes the residue (asabah) as there are no descendants.",
  },
  "grandfather-as-father": {
    bm: "Datuk menggantikan tempat bapa kerana bapa telah tiada.",
    en: "The grandfather inherits in place of the absent father.",
  },
  "grandfather-muqasamah": {
    bm: "Datuk berkongsi harta bersama saudara (muqasamah) atau mengambil 1/3 baki atau 1/6 harta — mana yang lebih banyak untuknya.",
    en: "The grandfather shares with the siblings (muqasamah) or takes 1/3 of the remainder or 1/6 of the whole — whichever is greater for him.",
  },
  akdariyya: {
    bm: "Kes Akdariyya: bahagian datuk dan saudara perempuan digabung lalu dibahagi semula 2:1.",
    en: "The Akdariyya case: the grandfather's and sister's shares are pooled then re-split 2:1.",
  },
  "mother-sixth": {
    bm: "Ibu menerima 1/6 kerana ada keturunan atau dua atau lebih adik-beradik.",
    en: "The mother takes 1/6 because there are descendants or two or more siblings.",
  },
  "mother-third": {
    bm: "Ibu menerima 1/3 kerana tiada keturunan dan kurang daripada dua adik-beradik.",
    en: "The mother takes 1/3 with no descendants and fewer than two siblings.",
  },
  "mother-third-of-remainder": {
    bm: "Ibu menerima 1/3 daripada baki selepas bahagian pasangan (kes Umariyyatayn).",
    en: "The mother takes 1/3 of the remainder after the spouse's share (the Umariyyatayn case).",
  },
  "grandmother-sixth": {
    bm: "Nenek menerima 1/6 kerana ibu telah tiada.",
    en: "The grandmother takes 1/6 in the absence of the mother.",
  },
  "single-daughter-half": {
    bm: "Seorang anak perempuan menerima 1/2 kerana tiada anak lelaki.",
    en: "A single daughter takes 1/2 as there is no son.",
  },
  "daughters-two-thirds": {
    bm: "Dua atau lebih anak perempuan berkongsi 2/3 kerana tiada anak lelaki.",
    en: "Two or more daughters share 2/3 as there is no son.",
  },
  "daughters-asabah-with-sons": {
    bm: "Anak-anak mengambil baki bersama, lelaki dua bahagian berbanding perempuan satu.",
    en: "The children take the residue together, each son receiving twice a daughter's portion.",
  },
  granddaughters: {
    bm: "Cucu mengambil baki, cucu lelaki dua bahagian berbanding cucu perempuan satu.",
    en: "The grandchildren take the residue, a grandson taking twice a granddaughter's portion.",
  },
  "granddaughter-sixth-complement": {
    bm: "Cucu perempuan menerima 1/6 sebagai pelengkap kepada 2/3 bersama seorang anak perempuan.",
    en: "The granddaughters take 1/6 to complete the two-thirds alongside one daughter.",
  },
  "siblings-asabah": {
    bm: "Adik-beradik mengambil baki, lelaki dua bahagian berbanding perempuan satu.",
    en: "The siblings take the residue, a brother taking twice a sister's portion.",
  },
  "sisters-fardh": {
    bm: "Saudara perempuan menerima bahagian tetap kerana tiada keturunan, bapa atau saudara lelaki.",
    en: "The sisters take a fixed share with no descendants, father, or brother.",
  },
  "sister-asabah-with-daughter": {
    bm: "Saudara perempuan menjadi asabah bersama anak/cucu perempuan dan mengambil baki.",
    en: "The sisters become residuary alongside the daughters and take the remainder.",
  },
  "maternal-siblings": {
    bm: "Saudara seibu berkongsi sama rata: seorang 1/6, dua atau lebih berkongsi 1/3.",
    en: "Maternal siblings share equally: 1/6 for one, 1/3 shared for two or more.",
  },
  awl: {
    bm: "'Awl: jumlah bahagian melebihi harta, maka semua dikecilkan secara berkadar.",
    en: "'Awl: the fixed shares exceed the estate, so every share is scaled down proportionally.",
  },
  radd: {
    bm: "Radd: lebihan harta dikembalikan kepada waris (kecuali pasangan) mengikut kadar bahagian.",
    en: "Radd: the surplus returns to the heirs (except the spouse) in proportion to their shares.",
  },
  baitulmal: {
    bm: "Baki diserahkan kepada Baitulmal kerana tiada waris lain yang layak menerimanya.",
    en: "The remainder goes to Baitulmal as no other eligible heir remains.",
  },
};

export function heirLabel(key: string, lang: Lang): string {
  const l = HEIR_LABELS[key];
  return l ? l[lang] : key;
}

export function explainShare(share: Share, lang: Lang): string {
  return REASONS[share.reason]?.[lang] ?? "";
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/** Display fraction in lowest terms (engine emits over the asl al-mas'alah,
 *  e.g. 3/24 — shown to users as 1/8). */
export function fractionText(share: Share): string {
  if (share.basis === "baitulmal") return "—";
  const [num, den] = share.fraction;
  if (num === 0) return "0";
  if (den === 1) return `${num}`;
  const d = gcd(num, den);
  const [n2, d2] = [num / d, den / d];
  return d2 === 1 ? `${n2}` : `${n2}/${d2}`;
}

export const GLOSSARY: { term: string; ar?: string; bm: string; en: string }[] = [
  { term: "Faraid", ar: "فرائض", bm: "Ilmu pembahagian harta pusaka orang Islam mengikut hukum syarak.", en: "The Islamic science of distributing a deceased Muslim's estate." },
  { term: "Fardh", ar: "فرض", bm: "Bahagian tetap yang ditentukan al-Quran (cth 1/2, 1/4, 1/6).", en: "A fixed share fixed by the Quran (e.g. 1/2, 1/4, 1/6)." },
  { term: "Asabah", ar: "عصبة", bm: "Waris yang mengambil baki harta selepas bahagian tetap diagihkan.", en: "Residuary heirs who take what remains after fixed shares." },
  { term: "Hijab", ar: "حجب", bm: "Halangan — waris yang lebih hampir menghalang yang lebih jauh.", en: "Blocking — a nearer heir excludes a more distant one." },
  { term: "'Awl", ar: "عول", bm: "Bahagian tetap melebihi 1, maka penyebut dinaikkan dan setiap bahagian dikecilkan.", en: "When fixed shares exceed the whole, the denominator is raised and shares shrink." },
  { term: "Radd", ar: "رد", bm: "Lebihan harta dikembalikan kepada waris bahagian tetap (kecuali pasangan).", en: "Surplus returned to fixed-share heirs (excluding the spouse)." },
  { term: "Umariyyatayn", ar: "العمريتان", bm: "Kes pasangan + ibu + bapa: ibu mengambil 1/3 daripada baki.", en: "Spouse + mother + father: the mother takes 1/3 of the remainder." },
  { term: "Harta sepencarian", bm: "Harta yang diperoleh bersama sepanjang perkahwinan; bahagian pasangan diasingkan dahulu sebelum faraid.", en: "Jointly-acquired matrimonial property; the spouse's share is taken out before faraid." },
  { term: "Wasiyyah", ar: "وصية", bm: "Wasiat — maksimum 1/3 harta, tidak kepada waris yang sedia mewarisi.", en: "Bequest — capped at one-third, not to an existing heir." },
  { term: "Baitulmal", bm: "Perbendaharaan negara/agama yang menerima harta jika tiada waris layak.", en: "The public treasury that receives the estate when no eligible heir remains." },
];
