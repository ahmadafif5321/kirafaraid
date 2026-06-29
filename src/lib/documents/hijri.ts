// Gregorian → Hijri (tabular/Kuwaiti algorithm, no network). Good enough for
// document dating; the civil tabular calendar can differ ±1 day from sighting.

const MONTHS_BM = [
  "Muharram", "Safar", "Rabiulawal", "Rabiulakhir", "Jamadilawal", "Jamadilakhir",
  "Rejab", "Syaaban", "Ramadan", "Syawal", "Zulkaedah", "Zulhijah",
];

function gregToJulian(year: number, month: number, day: number): number {
  if (month <= 2) {
    year -= 1;
    month += 12;
  }
  const a = Math.floor(year / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + b - 1524;
}

function julianToIslamic(jd: number): { year: number; month: number; day: number } {
  const l0 = jd - 1948440 + 10632;
  const n = Math.floor((l0 - 1) / 10631);
  let l = l0 - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
  const month = Math.floor((24 * l) / 709);
  const day = l - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return { year, month, day };
}

/** Returns e.g. "5 Muharram 1448 H". */
export function toHijri(date: Date): string {
  const jd = gregToJulian(date.getFullYear(), date.getMonth() + 1, date.getDate());
  const { year, month, day } = julianToIslamic(jd);
  return `${day} ${MONTHS_BM[month - 1]} ${year} H`;
}
