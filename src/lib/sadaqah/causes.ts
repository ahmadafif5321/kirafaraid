// KiraFaraid — Sadaqah categories and a seed catalogue of causes ("somewhere to give").
import type { SadaqahCategory, SadaqahCause } from "./types";

export const CATEGORY_LABELS: Record<SadaqahCategory, { bm: string; en: string }> = {
  masjid: { bm: "Masjid & Surau", en: "Mosques & prayer halls" },
  "anak-yatim": { bm: "Anak Yatim", en: "Orphans" },
  "fakir-miskin": { bm: "Fakir & Miskin", en: "The poor & needy" },
  wakaf: { bm: "Wakaf", en: "Endowment (waqf)" },
  tahfiz: { bm: "Tahfiz & Pondok", en: "Quran schools" },
  pendidikan: { bm: "Pendidikan", en: "Education" },
  bencana: { bm: "Bantuan Bencana", en: "Disaster relief" },
  umum: { bm: "Umum", en: "General" },
};

export const CATEGORIES = Object.keys(CATEGORY_LABELS) as SadaqahCategory[];

export const CAUSES: SadaqahCause[] = [
  {
    id: "masjid-pembinaan",
    category: "masjid",
    name: { bm: "Dana Pembinaan & Penyelenggaraan Masjid", en: "Mosque building & upkeep fund" },
    desc: { bm: "Menyumbang kepada pembinaan, baik pulih dan operasi masjid serta surau.", en: "Support building, repairs and running of mosques and prayer halls." },
  },
  {
    id: "anak-yatim-rumah",
    category: "anak-yatim",
    name: { bm: "Rumah Anak Yatim", en: "Orphanage care" },
    desc: { bm: "Keperluan harian, pendidikan dan kebajikan anak-anak yatim.", en: "Daily needs, education and welfare for orphans." },
  },
  {
    id: "fakir-bantuan",
    category: "fakir-miskin",
    name: { bm: "Bantuan Fakir & Miskin", en: "Aid for the poor & needy" },
    desc: { bm: "Bantuan makanan, tempat tinggal dan keperluan asas keluarga memerlukan.", en: "Food, shelter and basic needs for families in hardship." },
  },
  {
    id: "wakaf-quran",
    category: "wakaf",
    name: { bm: "Wakaf Al-Quran", en: "Quran endowment" },
    desc: { bm: "Mewakafkan naskhah Al-Quran ke masjid, sekolah dan komuniti.", en: "Endow copies of the Quran to mosques, schools and communities." },
  },
  {
    id: "tahfiz-biasiswa",
    category: "tahfiz",
    name: { bm: "Biasiswa Pelajar Tahfiz", en: "Tahfiz student sponsorship" },
    desc: { bm: "Menaja yuran dan keperluan pelajar tahfiz dan pondok.", en: "Sponsor fees and needs of Quran-memorisation students." },
  },
  {
    id: "pendidikan-anak",
    category: "pendidikan",
    name: { bm: "Tabung Pendidikan Anak Asnaf", en: "Education fund for needy children" },
    desc: { bm: "Yuran sekolah, alat tulis dan peralatan pembelajaran.", en: "School fees, stationery and learning equipment." },
  },
  {
    id: "bencana-banjir",
    category: "bencana",
    name: { bm: "Bantuan Mangsa Bencana", en: "Disaster victims relief" },
    desc: { bm: "Bantuan segera untuk mangsa banjir, kebakaran dan bencana lain.", en: "Immediate aid for flood, fire and other disaster victims." },
  },
  {
    id: "umum-baitulmal",
    category: "umum",
    name: { bm: "Sumbangan Umum (Baitulmal)", en: "General contribution (Baitulmal)" },
    desc: { bm: "Sumbangan umum yang diuruskan untuk pelbagai keperluan ummah.", en: "A general contribution managed for the community's varied needs." },
  },
];

export const causeById = (id?: string): SadaqahCause | undefined =>
  id ? CAUSES.find((c) => c.id === id) : undefined;
