import { View, Text, useColorScheme } from "react-native";
import { useAppStore } from "../store/appStore";
import { shortDayLabel, dayNumber, todayStr } from "../utils/dateHelpers";

type DayData = { date: string; count: number };
type Props = { days: DayData[] };

function DayCell({ date, count, isDark }: DayData & { isDark: boolean }) {
  const isToday = date === todayStr();
  const today = todayStr();

  let dotColor = isDark ? "#334155" : "#e2e8f0";
  if (count === 5) dotColor = "#15803d";
  else if (count >= 3) dotColor = "#22c55e";
  else if (count >= 1) dotColor = "#eab308";
  else if (count === 0 && date < today) dotColor = "#ef4444";

  return (
    <View className="flex-1 items-center">
      <Text className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 mb-1">
        {shortDayLabel(date)}
      </Text>
      <View
        className={`h-9 w-9 rounded-full items-center justify-center ${isToday ? "border-2 border-green-600" : ""}`}
        style={{ backgroundColor: dotColor }}
      >
        <Text
          className="text-[11px] font-bold"
          style={{ color: count > 0 || date < today ? "#fff" : isDark ? "#64748b" : "#94a3b8" }}
        >
          {count > 0 ? `${count}/5` : dayNumber(date)}
        </Text>
      </View>
    </View>
  );
}

export function WeeklyCalendar({ days }: Props) {
  const scheme = useColorScheme();
  const themePref = useAppStore((s) => s.themePreference);
  const isDark = themePref === "system" ? scheme === "dark" : themePref === "dark";

  return (
    <View
      className="mx-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 px-3 py-4"
      style={{ shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 }}
    >
      <View className="flex-row justify-between">
        {days.map((d) => (
          <DayCell key={d.date} date={d.date} count={d.count} isDark={isDark} />
        ))}
      </View>
    </View>
  );
}
