export type PrayerKey = "fajr" | "sunrise" | "dhuhr" | "asr" | "maghrib" | "isha";

export type PrayerSlot = { key: PrayerKey; time: string };

/** Mock times for the current locale day (24h HH:mm). */
export function getMockPrayerTimes(): PrayerSlot[] {
  return [
    { key: "fajr", time: "05:18" },
    { key: "sunrise", time: "06:42" },
    { key: "dhuhr", time: "12:35" },
    { key: "asr", time: "15:48" },
    { key: "maghrib", time: "18:12" },
    { key: "isha", time: "19:35" },
  ];
}

function parseToday(hhmm: string): Date {
  const [h, m] = hhmm.split(":").map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
}

/** Today’s clock time for a prayer slot (used for past / future styling). */
export function getPrayerMomentToday(slot: PrayerSlot, now: Date = new Date()): Date {
  const [h, m] = slot.time.split(":").map(Number);
  const d = new Date(now);
  d.setHours(h, m, 0, 0);
  return d;
}

export function isPrayerTimePast(slot: PrayerSlot, now: Date = new Date()): boolean {
  return getPrayerMomentToday(slot, now) < now;
}

export function getNextPrayer(
  slots: PrayerSlot[],
  now: Date = new Date(),
): { slot: PrayerSlot; at: Date } | null {
  for (const slot of slots) {
    const at = parseToday(slot.time);
    if (at > now) return { slot, at };
  }
  const first = slots[0];
  if (!first) return null;
  const at = parseToday(first.time);
  at.setDate(at.getDate() + 1);
  return { slot: first, at };
}

export function formatCountdown(ms: number): string {
  if (ms <= 0) return "0:00";
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** Split countdown for a segmented UI (always non-negative parts). */
export function getCountdownParts(ms: number): { h: number; m: number; s: number } {
  if (ms <= 0) return { h: 0, m: 0, s: 0 };
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return { h, m, s };
}
