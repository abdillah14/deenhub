import type { DailyLog } from "../types/prayer";
import { PRAYER_NAMES } from "../types/prayer";

export function isPerfectDay(log: DailyLog | undefined): boolean {
  if (!log) return false;
  return PRAYER_NAMES.every((p) => log.prayers[p]?.status === "prayed");
}

export function calculateCurrentStreak(logs: Record<string, DailyLog>): number {
  let streak = 0;
  const d = new Date();
  // Don't penalise today if it's still in progress
  d.setDate(d.getDate() - 1);

  while (true) {
    const key = d.toISOString().slice(0, 10);
    if (!isPerfectDay(logs[key])) break;
    streak++;
    d.setDate(d.getDate() - 1);
    if (streak > 3650) break; // safety
  }
  return streak;
}

export function calculateLongestStreak(logs: Record<string, DailyLog>): number {
  const sorted = Object.keys(logs).sort();
  let longest = 0;
  let current = 0;
  for (const date of sorted) {
    if (isPerfectDay(logs[date])) {
      current++;
      longest = Math.max(longest, current);
    } else {
      current = 0;
    }
  }
  return longest;
}

export type MonthlyStats = {
  month: string; // "YYYY-MM"
  totalPossible: number;
  prayed: number;
  missed: number;
  late: number;
  completionPct: number;
  onTimePct: number;
  latePct: number;
  perfectDays: number;
  daysTracked: number;
};

export function getMonthlyStats(
  logs: Record<string, DailyLog>,
  month: string, // "YYYY-MM"
): MonthlyStats {
  const entries = Object.entries(logs).filter(([d]) => d.startsWith(month));
  let prayed = 0, missed = 0, late = 0, perfectDays = 0;

  for (const [date, log] of entries) {
    let dayPrayed = 0;
    for (const p of PRAYER_NAMES) {
      const s = log.prayers[p]?.status;
      if (s === "prayed") { prayed++; dayPrayed++; }
      else if (s === "missed") missed++;
      else if (s === "late") late++;
    }
    if (dayPrayed === 5) perfectDays++;
  }

  const daysTracked = entries.length;
  const totalPossible = daysTracked * 5;
  const marked = prayed + missed + late;

  return {
    month,
    totalPossible,
    prayed,
    missed,
    late,
    completionPct: totalPossible > 0 ? Math.round((prayed / totalPossible) * 100) : 0,
    onTimePct: marked > 0 ? Math.round((prayed / marked) * 100) : 0,
    latePct: marked > 0 ? Math.round((late / marked) * 100) : 0,
    perfectDays,
    daysTracked,
  };
}
