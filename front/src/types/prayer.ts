// Shared prayer types and constants — no store imports, no circular deps
import { getMockPrayerTimes } from "../lib/prayerTimes";

export type PrayerStatus = "not_marked" | "prayed" | "missed" | "late" | "pending";
export type PrayerName = "fajr" | "dhuhr" | "asr" | "maghrib" | "isha";

export const PRAYER_NAMES: PrayerName[] = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

/**
 * Derived from getMockPrayerTimes() — single source of truth.
 * When a real API is wired in, only prayerTimes.ts needs to change.
 */
function buildPrayerTimeMap(): Record<PrayerName, string> {
  const slots = getMockPrayerTimes();
  const map: Partial<Record<PrayerName, string>> = {};
  for (const slot of slots) {
    if (slot.key !== "sunrise") {
      map[slot.key as PrayerName] = slot.time;
    }
  }
  // Fallback defaults in case a key is missing
  return {
    fajr:    map.fajr    ?? "05:18",
    dhuhr:   map.dhuhr   ?? "12:35",
    asr:     map.asr     ?? "15:48",
    maghrib: map.maghrib ?? "18:12",
    isha:    map.isha    ?? "19:35",
  };
}

export const PRAYER_TIME_24H: Record<PrayerName, string> = buildPrayerTimeMap();

export type PrayerEntry = {
  status: PrayerStatus;
  timestamp?: string;
};

export type DailyLog = {
  date: string;
  prayers: Record<PrayerName, PrayerEntry>;
};
