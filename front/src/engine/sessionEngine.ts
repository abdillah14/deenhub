export type DhikrSession = {
  id: string;
  dhikrId: string;
  currentCount: number;
  goal: number;
  completed: boolean;
  startTime: string; // ISO
  endTime?: string;  // ISO
};

export type DailyDhikrHistory = {
  date: string; // YYYY-MM-DD
  totalCount: number;
  dhikrBreakdown: Record<string, number>;
  sessions: DhikrSession[];
};

export type TasbihAchievement = {
  id: string;
  emoji: string;
  title: string;
  description: string;
  unlocked: boolean;
  unlockedAt?: string;
};

export const TASBIH_ACHIEVEMENT_DEFS: Omit<TasbihAchievement, "unlocked" | "unlockedAt">[] = [
  { id: "first_dhikr",    emoji: "📿", title: "First Dhikr",         description: "Complete your first dhikr session"       },
  { id: "century",        emoji: "💯", title: "Century",             description: "100 dhikr in a single day"               },
  { id: "thousand",       emoji: "🕌", title: "1000 Total",          description: "1,000 total dhikr recitations"           },
  { id: "ten_thousand",   emoji: "🌟", title: "10,000 Total",        description: "10,000 total dhikr recitations"          },
  { id: "streak_3",       emoji: "🔥", title: "3-Day Streak",        description: "Dhikr on 3 consecutive days"             },
  { id: "streak_7",       emoji: "🔥", title: "7-Day Streak",        description: "Dhikr on 7 consecutive days"             },
  { id: "streak_30",      emoji: "🌙", title: "30-Day Streak",       description: "Dhikr on 30 consecutive days"            },
  { id: "all_presets",    emoji: "✨", title: "Full Spectrum",        description: "Use all 8 built-in dhikr at least once"  },
  { id: "goal_5",         emoji: "🎯", title: "Goal Achiever",       description: "Complete 5 dhikr goals"                  },
  { id: "goal_50",        emoji: "🏆", title: "Dedicated",           description: "Complete 50 dhikr goals"                 },
];

export function createSession(dhikrId: string, goal: number): DhikrSession {
  return {
    id: `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    dhikrId,
    currentCount: 0,
    goal,
    completed: false,
    startTime: new Date().toISOString(),
  };
}

export function computeTasbihAchievements(
  history: Record<string, DailyDhikrHistory>,
  existing: TasbihAchievement[],
  totalGoalsCompleted: number,
  usedDhikrIds: Set<string>,
): TasbihAchievement[] {
  const existingMap = new Map(existing.map((a) => [a.id, a]));
  const wasUnlocked = (id: string) => existingMap.get(id)?.unlocked ?? false;
  const prevUnlockedAt = (id: string) => existingMap.get(id)?.unlockedAt;

  const sortedDates = Object.keys(history).sort();
  const today = new Date().toISOString().slice(0, 10);

  // Total count across all time
  const grandTotal = Object.values(history).reduce((s, d) => s + d.totalCount, 0);

  // Today's count
  const todayCount = history[today]?.totalCount ?? 0;

  // Streak calculation
  let streak = 0;
  for (let i = sortedDates.length - 1; i >= 0; i--) {
    const d = sortedDates[i]!;
    if ((history[d]?.totalCount ?? 0) > 0) streak++;
    else break;
  }

  // Any session ever
  const hasAnySession = sortedDates.some((d) => (history[d]?.totalCount ?? 0) > 0);

  return TASBIH_ACHIEVEMENT_DEFS.map((def) => {
    const already = wasUnlocked(def.id);
    let unlocked = already;

    if (!already) {
      switch (def.id) {
        case "first_dhikr":  unlocked = hasAnySession; break;
        case "century":      unlocked = todayCount >= 100; break;
        case "thousand":     unlocked = grandTotal >= 1000; break;
        case "ten_thousand": unlocked = grandTotal >= 10000; break;
        case "streak_3":     unlocked = streak >= 3; break;
        case "streak_7":     unlocked = streak >= 7; break;
        case "streak_30":    unlocked = streak >= 30; break;
        case "all_presets":  unlocked = usedDhikrIds.size >= 8; break;
        case "goal_5":       unlocked = totalGoalsCompleted >= 5; break;
        case "goal_50":      unlocked = totalGoalsCompleted >= 50; break;
      }
    }

    return {
      ...def,
      unlocked,
      unlockedAt: unlocked ? (already ? prevUnlockedAt(def.id) : today) : undefined,
    };
  });
}
