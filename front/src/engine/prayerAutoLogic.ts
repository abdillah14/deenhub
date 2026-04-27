import type { PrayerName, PrayerEntry, DailyLog } from "../types/prayer";
import { PRAYER_NAMES, PRAYER_TIME_24H } from "../types/prayer";

/** Minutes after prayer time before it's considered "late" */
export const ON_TIME_WINDOW_MIN = 30;
/** Minutes after prayer time before it's auto-suggested as missed */
export const MISSED_WINDOW_MIN = 120;

export function getPrayerDateTime(prayer: PrayerName, date: string, now?: Date): Date {
  const [h, m] = PRAYER_TIME_24H[prayer].split(":").map(Number);
  const d = new Date(date + "T00:00:00");
  d.setHours(h, m, 0, 0);
  return d;
}

export type PrayerSuggestion = {
  prayer: PrayerName;
  suggestion: "pending" | "suggest_missed" | "on_time" | "late" | null;
  minutesSince: number;
};

/**
 * For each prayer, compute what the system suggests based on current time.
 * Does NOT write anything — caller decides whether to apply.
 */
export function computeSuggestions(
  date: string,
  log: DailyLog,
  now: Date = new Date(),
): PrayerSuggestion[] {
  return PRAYER_NAMES.map((prayer) => {
    const prayerTime = getPrayerDateTime(prayer, date, now);
    const minutesSince = (now.getTime() - prayerTime.getTime()) / 60_000;
    const entry = log.prayers[prayer];
    const status = entry?.status ?? "not_marked";

    // Already marked by user — no suggestion
    if (status === "prayed" || status === "missed" || status === "late") {
      return { prayer, suggestion: null, minutesSince };
    }

    if (minutesSince < 0) {
      // Prayer time hasn't arrived yet
      return { prayer, suggestion: null, minutesSince };
    }

    if (minutesSince <= ON_TIME_WINDOW_MIN) {
      return { prayer, suggestion: "pending", minutesSince };
    }

    if (minutesSince <= MISSED_WINDOW_MIN) {
      return { prayer, suggestion: "pending", minutesSince };
    }

    // Beyond missed window — suggest missed
    return { prayer, suggestion: "suggest_missed", minutesSince };
  });
}

/**
 * Auto-apply statuses for prayers that are past the missed window
 * and still not marked. Respects user choices — never overwrites.
 */
export function autoApplyMissed(
  date: string,
  log: DailyLog,
  now: Date = new Date(),
): Partial<Record<PrayerName, "missed">> {
  const updates: Partial<Record<PrayerName, "missed">> = {};
  for (const prayer of PRAYER_NAMES) {
    const prayerTime = getPrayerDateTime(prayer, date);
    const minutesSince = (now.getTime() - prayerTime.getTime()) / 60_000;
    const status = log.prayers[prayer]?.status ?? "not_marked";
    if (status === "not_marked" && minutesSince > MISSED_WINDOW_MIN) {
      updates[prayer] = "missed";
    }
  }
  return updates;
}

/**
 * Determine the smart status when user taps "Mark Prayed":
 * - within ON_TIME_WINDOW_MIN → "prayed"
 * - within MISSED_WINDOW_MIN  → "late"
 * - beyond                    → "late" (user is marking late)
 */
export function resolveMarkStatus(
  prayer: PrayerName,
  date: string,
  now: Date = new Date(),
): "prayed" | "late" {
  const prayerTime = getPrayerDateTime(prayer, date);
  const minutesSince = (now.getTime() - prayerTime.getTime()) / 60_000;
  return minutesSince <= ON_TIME_WINDOW_MIN ? "prayed" : "late";
}
