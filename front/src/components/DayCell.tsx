import { Text, View } from "react-native";
import type { CalendarDay } from "../utils/hijriUtils";

type Props = {
  day: CalendarDay;
  isDark: boolean;
};

export function DayCell({ day, isDark }: Props) {
  const hasEvent = day.events.length > 0;
  const isToday = day.isToday;
  const isCurrentMonth = day.isCurrentMonth;

  return (
    <View className="flex-1 aspect-square p-1">
      <View
        className={`flex-1 items-center justify-center rounded-lg ${
          isToday
            ? "bg-green-600 dark:bg-green-700"
            : hasEvent && isCurrentMonth
              ? "bg-green-50 dark:bg-green-900/20"
              : "bg-transparent"
        }`}
      >
        <Text
          className={`text-sm font-semibold ${
            isToday
              ? "text-white"
              : isCurrentMonth
                ? isDark
                  ? "text-slate-100"
                  : "text-slate-900"
                : isDark
                  ? "text-slate-600"
                  : "text-slate-400"
          }`}
        >
          {day.hijriDay}
        </Text>
        <Text
          className={`text-[9px] mt-0.5 ${
            isToday
              ? "text-green-100"
              : isCurrentMonth
                ? isDark
                  ? "text-slate-400"
                  : "text-slate-500"
                : isDark
                  ? "text-slate-700"
                  : "text-slate-400"
          }`}
        >
          {day.gregorianDate.getDate()}
        </Text>
        {hasEvent && isCurrentMonth && (
          <View className="absolute bottom-1 w-1 h-1 rounded-full bg-green-600 dark:bg-green-400" />
        )}
      </View>
    </View>
  );
}
