import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { todayStr, lastNDays } from "../utils/dateHelpers";
import { autoApplyMissed } from "../engine/prayerAutoLogic";
import { computeAchievements, type Achievement } from "../engine/achievementEngine";
import { calculateCurrentStreak, calculateLongestStreak, getMonthlyStats, type MonthlyStats } from "../engine/streakEngine";
import type { PrayerStatus, PrayerName, PrayerEntry, DailyLog } from "../types/prayer";
import { PRAYER_NAMES, PRAYER_TIME_24H } from "../types/prayer";

// Re-export for convenience
export type { PrayerStatus, PrayerName, PrayerEntry, DailyLog };
export { PRAYER_NAMES, PRAYER_TIME_24H };

const STORAGE_KEY = "@deenhub:prayer_tracker_v2";

export function isPrayerPast(prayer: PrayerName, now: Date = new Date()): boolean {
  const [h, m] = PRAYER_TIME_24H[prayer].split(":").map(Number);
  const t = new Date(now);
  t.setHours(h, m, 0, 0);
  return t < now;
}

function emptyDay(date: string): DailyLog {
  const empty: PrayerEntry = { status: "not_marked" };
  return {
    date,
    prayers: {
      fajr: { ...empty },
      dhuhr: { ...empty },
      asr: { ...empty },
      maghrib: { ...empty },
      isha: { ...empty },
    },
  };
}

type PersistedShape = {
  logs: Record<string, DailyLog>;
  achievements: Achievement[];
};

type PrayerState = {
  hydrated: boolean;
  logs: Record<string, DailyLog>;
  achievements: Achievement[];

  hydrate: () => Promise<void>;
  markPrayer: (date: string, prayer: PrayerName, status: PrayerStatus) => void;
  autoMarkMissed: () => void;

  getTodayLog: () => DailyLog;
  getDailyCompletion: (date: string) => number;
  getWeeklyCompletion: () => { date: string; count: number }[];
  getMonthlyStats: (month: string) => MonthlyStats;
  getWeeklyStats: () => { total: number; pct: number; streak: number; longestStreak: number };
  calculateStreak: () => number;
};

async function persist(data: PersistedShape) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export const usePrayerStore = create<PrayerState>((set, get) => ({
  hydrated: false,
  logs: {},
  achievements: [],

  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedShape>;
        set({
          hydrated: true,
          logs: parsed.logs ?? {},
          achievements: parsed.achievements ?? [],
        });
      } else {
        set({ hydrated: true, logs: {}, achievements: [] });
      }
    } catch {
      set({ hydrated: true, logs: {}, achievements: [] });
    }
  },

  markPrayer: (date, prayer, status) => {
    const { logs, achievements } = get();
    const existing = logs[date] ?? emptyDay(date);
    const updated: DailyLog = {
      ...existing,
      prayers: {
        ...existing.prayers,
        [prayer]: {
          status,
          timestamp: new Date().toISOString(),
        },
      },
    };
    const nextLogs = { ...logs, [date]: updated };
    // Update state immediately for instant UI feedback
    set({ logs: nextLogs });
    // Defer heavy work (achievements + persist) off the critical path
    setTimeout(() => {
      const nextAchievements = computeAchievements(nextLogs, achievements);
      set({ achievements: nextAchievements });
      void persist({ logs: nextLogs, achievements: nextAchievements });
    }, 0);
  },

  autoMarkMissed: () => {
    const { logs } = get();
    const today = todayStr();
    const existing = logs[today] ?? emptyDay(today);
    const updates = autoApplyMissed(today, existing);
    if (Object.keys(updates).length === 0) return;
    const { markPrayer } = get();
    for (const [prayer, status] of Object.entries(updates) as [PrayerName, "missed"][]) {
      markPrayer(today, prayer, status);
    }
  },

  getTodayLog: () => {
    const { logs } = get();
    return logs[todayStr()] ?? emptyDay(todayStr());
  },

  getDailyCompletion: (date) => {
    const { logs } = get();
    const log = logs[date];
    if (!log) return 0;
    return PRAYER_NAMES.filter((p) => log.prayers[p]?.status === "prayed").length;
  },

  getWeeklyCompletion: () => {
    const days = lastNDays(7);
    return days.map((date) => ({ date, count: get().getDailyCompletion(date) }));
  },

  getMonthlyStats: (month) => {
    return getMonthlyStats(get().logs, month);
  },

  calculateStreak: () => calculateCurrentStreak(get().logs),

  getWeeklyStats: () => {
    const weekly = get().getWeeklyCompletion();
    const total = weekly.reduce((s, d) => s + d.count, 0);
    const pct = Math.round((total / 35) * 100);
    const streak = calculateCurrentStreak(get().logs);
    const longestStreak = calculateLongestStreak(get().logs);
    return { total, pct, streak, longestStreak };
  },
}));
