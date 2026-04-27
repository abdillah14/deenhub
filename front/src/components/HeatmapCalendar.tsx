import { View, Text, ScrollView, useColorScheme } from "react-native";
import { useAppStore } from "../store/appStore";
import { dayNumber, shortDayLabel } from "../utils/dateHelpers";

type DayData = { date: string; count: number };

type Props = {
  days: DayData[]; // up to 30 days, oldest first
};

function cellColor(count: number, date: string, isDark: boolean): string {
  const today = new Date().toISOString().slice(0, 10);
  if (date > today) return isDark ? "#1e293b" : "#f1f5f9"; // future
  if (count === 5) return "#15803d";
  if (count >= 4) return "#22c55e";
  if (count >= 3) return "#86efac";
  if (count >= 1) return "#eab308";
  if (count === 0 && date < today) return isDark ? "#7f1d1d" : "#fecaca";
  return isDark ? "#1e293b" : "#f1f5f9";
}

export function HeatmapCalendar({ days }: Props) {
  const scheme = useColorScheme();
  const themePref = useAppStore((s) => s.themePreference);
  const isDark = themePref === "system" ? scheme === "dark" : themePref === "dark";
  const today = new Date().toISOString().slice(0, 10);

  // Split into weeks (rows of 7)
  const weeks: DayData[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  return (
    <View>
      {/* Day labels */}
      <View className="flex-row mb-1 px-1">
        {["S","M","T","W","T","F","S"].map((d, i) => (
          <View key={i} className="flex-1 items-center">
            <Text className="text-[9px] font-bold text-slate-400 dark:text-slate-600">{d}</Text>
          </View>
        ))}
      </View>

      {weeks.map((week, wi) => (
        <View key={wi} className="flex-row mb-1 px-1 gap-1">
          {week.map((day) => {
            const isToday = day.date === today;
            const color = cellColor(day.count, day.date, isDark);
            return (
              <View
                key={day.date}
                className={`flex-1 aspect-square rounded-md items-center justify-center ${isToday ? "border-2 border-green-500" : ""}`}
                style={{ backgroundColor: color }}
              >
                <Text
                  className="text-[9px] font-bold"
                  style={{ color: day.count >= 3 ? "#fff" : isDark ? "#64748b" : "#94a3b8" }}
                >
                  {dayNumber(day.date)}
                </Text>
              </View>
            );
          })}
          {/* Pad last row */}
          {week.length < 7 && Array.from({ length: 7 - week.length }).map((_, i) => (
            <View key={`pad-${i}`} className="flex-1 aspect-square" />
          ))}
        </View>
      ))}

      {/* Legend */}
      <View className="flex-row items-center gap-3 mt-2 px-1 flex-wrap">
        {[
          { color: "#15803d", label: "5/5" },
          { color: "#86efac", label: "3-4" },
          { color: "#eab308", label: "1-2" },
          { color: isDark ? "#7f1d1d" : "#fecaca", label: "0" },
        ].map((l) => (
          <View key={l.label} className="flex-row items-center gap-1">
            <View className="h-3 w-3 rounded-sm" style={{ backgroundColor: l.color }} />
            <Text className="text-[10px] text-slate-400 dark:text-slate-500">{l.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
