// ─── Hijri month names in 3 languages ────────────────────────────────────────
export const HIJRI_MONTHS_EN = [
  "Muharram",
  "Safar",
  "Rabi' al-Awwal",
  "Rabi' al-Thani",
  "Jumada al-Awwal",
  "Jumada al-Thani",
  "Rajab",
  "Sha'ban",
  "Ramadan",
  "Shawwal",
  "Dhu al-Qi'dah",
  "Dhu al-Hijjah",
];

export const HIJRI_MONTHS_FR = [
  "Mouharram",
  "Safar",
  "Rabi' al-Awwal",
  "Rabi' al-Thani",
  "Joumada al-Awwal",
  "Joumada al-Thani",
  "Rajab",
  "Cha'ban",
  "Ramadan",
  "Chawwal",
  "Dhou al-Qi'dah",
  "Dhou al-Hijjah",
];

export const HIJRI_MONTHS_SW = [
  "Muharram",
  "Safar",
  "Rabi' al-Awwal",
  "Rabi' al-Thani",
  "Jumada al-Awwal",
  "Jumada al-Thani",
  "Rajab",
  "Sha'ban",
  "Ramadhani",
  "Shawwal",
  "Dhu al-Qi'dah",
  "Dhu al-Hijjah",
];

export function getHijriMonthName(
  monthIndex: number,
  lang: "en" | "fr" | "sw"
): string {
  const idx = monthIndex - 1; // months are 1-indexed
  if (lang === "fr") return HIJRI_MONTHS_FR[idx] ?? "";
  if (lang === "sw") return HIJRI_MONTHS_SW[idx] ?? "";
  return HIJRI_MONTHS_EN[idx] ?? "";
}
