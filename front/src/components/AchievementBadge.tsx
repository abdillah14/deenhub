import { Ionicons } from "@expo/vector-icons";
import { View, Text, useColorScheme } from "react-native";
import type { Achievement } from "../engine/achievementEngine";
import { useAppStore } from "../store/appStore";

type Props = { achievement: Achievement };

// Map achievement id → Ionicons name + color
const ACHIEVEMENT_ICONS: Record<string, { name: keyof typeof Ionicons.glyphMap; color: string }> = {
  first_perfect:   { name: "star",                    color: "#f59e0b" },
  streak_3:        { name: "flame",                   color: "#f97316" },
  streak_7:        { name: "flame",                   color: "#ef4444" },
  streak_30:       { name: "flame",                   color: "#dc2626" },
  monthly_80:      { name: "trending-up",             color: "#6366f1" },
  monthly_100:     { name: "checkmark-circle",        color: "#15803d" },
  early_bird:      { name: "sunny",                   color: "#f59e0b" },
  consistent_week: { name: "calendar-outline",        color: "#0ea5e9" },
};

export function AchievementBadge({ achievement }: Props) {
  const scheme = useColorScheme();
  const themePref = useAppStore((s) => s.themePreference);
  const isDark = themePref === "system" ? scheme === "dark" : themePref === "dark";
  const { id, unlocked, title, description, unlockedAt } = achievement;

  const iconDef = ACHIEVEMENT_ICONS[id] ?? { name: "ribbon-outline" as keyof typeof Ionicons.glyphMap, color: "#94a3b8" };
  const iconColor = unlocked ? iconDef.color : isDark ? "#334155" : "#cbd5e1";
  const iconBg = unlocked
    ? iconDef.color + "20"
    : isDark ? "#1e293b" : "#f1f5f9";

  return (
    <View
      className={`rounded-2xl border px-4 py-4 items-center ${
        unlocked
          ? isDark ? "bg-green-900/20 border-green-700" : "bg-green-50 border-green-200"
          : isDark ? "bg-slate-900 border-slate-800" : "bg-slate-50 border-slate-200"
      }`}
      style={{ shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 }}
    >
      {/* Icon circle */}
      <View
        className="h-14 w-14 rounded-full items-center justify-center mb-2"
        style={{ backgroundColor: iconBg, opacity: unlocked ? 1 : 0.5 }}
      >
        <Ionicons name={iconDef.name} size={28} color={iconColor} />
      </View>

      <Text
        className={`text-[13px] font-bold text-center mb-1 ${
          unlocked ? "text-slate-900 dark:text-slate-50" : "text-slate-400 dark:text-slate-600"
        }`}
        numberOfLines={2}
      >
        {title}
      </Text>
      <Text
        className={`text-[10px] text-center leading-4 ${
          unlocked ? "text-slate-500 dark:text-slate-400" : "text-slate-300 dark:text-slate-700"
        }`}
        numberOfLines={3}
      >
        {description}
      </Text>

      {unlocked && unlockedAt ? (
        <View className="mt-2 px-2 py-0.5 rounded-full bg-green-600 flex-row items-center gap-1">
          <Ionicons name="checkmark" size={9} color="#fff" />
          <Text className="text-[9px] font-bold text-white">
            {new Date(unlockedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          </Text>
        </View>
      ) : (
        <View className="mt-2 px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 flex-row items-center gap-1">
          <Ionicons name="lock-closed" size={9} color={isDark ? "#475569" : "#94a3b8"} />
          <Text className="text-[9px] font-bold text-slate-400 dark:text-slate-600">Locked</Text>
        </View>
      )}
    </View>
  );
}
