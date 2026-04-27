/**
 * Minimal Gregorian → Hijri conversion (Umm al-Qura approximation).
 * Accurate to ±1 day for most dates. Good enough for display purposes.
 */
export type HijriDate = { day: number; month: number; year: number };

const HIJRI_MONTHS_EN = [
  "Muharram", "Safar", "Rabi' al-Awwal", "Rabi' al-Thani",
  "Jumada al-Awwal", "Jumada al-Thani", "Rajab", "Sha'ban",
  "Ramadan", "Shawwal", "Dhu al-Qi'dah", "Dhu al-Hijjah",
];

// Julian Day Number for a Gregorian date
function gregorianToJD(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

export function toHijri(date: Date): HijriDate {
  const jd = gregorianToJD(date.getFullYear(), date.getMonth() + 1, date.getDate());
  const z = jd - 1948439 + 10632;
  const n = Math.floor((z - 1) / 10631);
  const z2 = z - 10631 * n + 354;
  const j =
    Math.floor((10985 - z2) / 5316) * Math.floor((50 * z2) / 17719) +
    Math.floor(z2 / 5670) * Math.floor((43 * z2) / 15238);
  const z3 = z2 - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
  const month = Math.floor((24 * z3) / 709);
  const day = z3 - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return { day, month, year };
}

export function formatHijri(date: Date): string {
  const h = toHijri(date);
  return `${h.day} ${HIJRI_MONTHS_EN[h.month - 1]} ${h.year}`;
}
