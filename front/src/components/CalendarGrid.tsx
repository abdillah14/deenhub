import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { DayCell } from "./DayCell";
import type { CalendarDay } from "../utils/hijriUtils";

const DOW_KEYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

type Props = {
  days: CalendarDay[];
  isDark: boolean;
};

export function CalendarGrid({ days, isDark }: Props) {
  const { t } = useTranslation();

  const rows: CalendarDay[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    rows.push(days.slice(i, i + 7));
  }

  return (
    <View>
      {/* Day-of-week header */}
      <View className="flex-row mb-1">
        {DOW_KEYS.map((d) => (
          <View key={d} className="flex-1 items-center py-1">
            <Text
              className={`text-xs font-semibold ${
                isDark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              {t(`calendar.dow.${d.toLowerCase()}`)}
            </Text>
          </View>
        ))}
      </View>

      {/* Calendar rows */}
      {rows.map((row, ri) => (
        <View key={ri} className="flex-row">
          {row.map((day, di) => (
            <DayCell
              key={`${day.hijriYear}-${day.hijriMonth}-${day.hijriDay}-${di}`}
              day={day}
              isDark={isDark}
            />
          ))}
        </View>
      ))}
    </View>
  );
}
