import type { PrayerName, DailyLog } from "../types/prayer";
import { PRAYER_NAMES } from "../types/prayer";

export type Achievement = {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  unlockedAt?: string;
};

export const ACHIEVEMENT_DEFS: Omit<Achievement, "unlocked" | "unlockedAt">[] = [
  { id: "first_perfect",   title: "First Perfect Day",    description: "Complete all 5 prayers in a day"          },
  { id: "streak_3",        title: "3-Day Streak",         description: "3 consecutive perfect days"               },
  { id: "streak_7",        title: "7-Day Streak",         description: "7 consecutive perfect days"               },
  { id: "streak_30",       title: "30-Day Streak",        description: "30 consecutive perfect days"              },
  { id: "monthly_80",      title: "80% Monthly",          description: "80% completion in a calendar month"       },
  { id: "monthly_100",     title: "Perfect Month",        description: "100% completion in a calendar month"      },
  { id: "early_bird",      title: "Early Bird",           description: "Mark Fajr on time 7 days in a row"        },
  { id: "consistent_week", title: "Consistent Week",      description: "At least 4/5 prayers every day for a week"},
];

function isPerfectDay(log: DailyLog): boolean {
  return PRAYER_NAMES.every((p) => log.prayers[p]?.status === "prayed");
}

export function computeAchievements(
  logs: Record<string, DailyLog>,
  existing: Achievement[],
): Achievement[] {
  const existingMap = new Map(existing.map((a) => [a.id, a]));

  function wasUnlocked(id: string) {
    return existingMap.get(id)?.unlocked ?? false;
  }
  function unlockedAt(id: string) {
    return existingMap.get(id)?.unlockedAt;
  }

  const sortedDates = Object.keys(logs).sort();

  // ── streak calculation ──
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;
  for (const date of sortedDates) {
    if (isPerfectDay(logs[date]!)) {
      tempStreak++;
      longestStreak = Math.max(longestStreak, tempStreak);
    } else {
      tempStreak = 0;
    }
  }
  // current streak = trailing perfect days
  for (let i = sortedDates.length - 1; i >= 0; i--) {
    if (isPerfectDay(logs[sortedDates[i]!]!)) currentStreak++;
    else break;
  }

  // ── monthly completion ──
  const monthMap: Record<string, { prayed: number; total: number }> = {};
  for (const date of sortedDates) {
    const month = date.slice(0, 7);
    if (!monthMap[month]) monthMap[month] = { prayed: 0, total: 0 };
    for (const p of PRAYER_NAMES) {
      monthMap[month]!.total++;
      if (logs[date]!.prayers[p]?.status === "prayed") monthMap[month]!.prayed++;
    }
  }
  const best80Month = Object.values(monthMap).some(
    (m) => m.total > 0 && m.prayed / m.total >= 0.8,
  );
  const perfectMonth = Object.values(monthMap).some(
    (m) => m.total > 0 && m.prayed === m.total,
  );

  // ── fajr streak ──
  let fajrStreak = 0;
  for (let i = sortedDates.length - 1; i >= 0; i--) {
    const s = logs[sortedDates[i]!]!.prayers.fajr?.status;
    if (s === "prayed") fajrStreak++;
    else break;
  }

  // ── consistent week (4+/5 every day for 7 days) ──
  let consistentWeek = false;
  if (sortedDates.length >= 7) {
    const last7 = sortedDates.slice(-7);
    consistentWeek = last7.every((d) => {
      const count = PRAYER_NAMES.filter((p) => logs[d]!.prayers[p]?.status === "prayed").length;
      return count >= 4;
    });
  }

  const today = new Date().toISOString().slice(0, 10);

  return ACHIEVEMENT_DEFS.map((def) => {
    const alreadyUnlocked = wasUnlocked(def.id);
    let unlocked = alreadyUnlocked;

    if (!alreadyUnlocked) {
      switch (def.id) {
        case "first_perfect":   unlocked = sortedDates.some((d) => isPerfectDay(logs[d]!)); break;
        case "streak_3":        unlocked = longestStreak >= 3; break;
        case "streak_7":        unlocked = longestStreak >= 7; break;
        case "streak_30":       unlocked = longestStreak >= 30; break;
        case "monthly_80":      unlocked = best80Month; break;
        case "monthly_100":     unlocked = perfectMonth; break;
        case "early_bird":      unlocked = fajrStreak >= 7; break;
        case "consistent_week": unlocked = consistentWeek; break;
      }
    }

    return {
      ...def,
      unlocked,
      unlockedAt: unlocked ? (alreadyUnlocked ? unlockedAt(def.id) : today) : undefined,
    };
  });
}
