import { Ionicons } from "@expo/vector-icons";
import { Text, View, useColorScheme } from "react-native";

import type { PrayerKey } from "../lib/prayerTimes";
import { useAppStore } from "../store/appStore";

const ICONS: Record<PrayerKey, keyof typeof Ionicons.glyphMap> = {
  fajr: "moon-outline",
  sunrise: "sunny-outline",
  dhuhr: "sunny",
  asr: "partly-sunny-outline",
  maghrib: "flash-outline",
  isha: "moon",
};

type Props = {
  name: string;
  subtitle?: string;
  time: string;
  prayerKey: PrayerKey;
  isNext: boolean;
  isPast: boolean;
  isLast?: boolean;
};

export function PrayerTimeRow({ name, subtitle, time, prayerKey, isNext, isPast, isLast }: Props) {
  const scheme = useColorScheme();
  const themePref = useAppStore((s) => s.themePreference);
  const isDark = themePref === "system" ? scheme === "dark" : themePref === "dark";

  const icon = ICONS[prayerKey];

  // Format time to 12h AM/PM
  const [hStr, mStr] = time.split(":");
  const h24 = parseInt(hStr, 10);
  const ampm = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const displayTime = `${String(h12).padStart(2, "0")}:${mStr} ${ampm}`;

  if (isNext) {
    return (
      <View className={`flex-row items-center px-4 py-3.5 bg-green-50 dark:bg-green-900/20 ${!isLast ? "border-b border-green-100 dark:border-green-800/40" : ""}`}>
        <View className="h-10 w-10 rounded-full bg-green-600 items-center justify-center mr-3.5">
          <Ionicons name={icon} size={20} color="#fff" />
        </View>
        <View className="flex-1 min-w-0 pr-2">
          <Text className="text-[15px] font-bold text-slate-900 dark:text-slate-50 leading-tight">
            {name}
          </Text>
          {subtitle ? (
            <Text className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</Text>
          ) : null}
        </View>
        <Text className="text-[15px] font-bold text-slate-900 dark:text-slate-50 tabular-nums mr-2">
          {displayTime}
        </Text>
        <View className="h-6 w-6 rounded-full bg-green-600 items-center justify-center">
          <Ionicons name="checkmark" size={14} color="#fff" />
        </View>
      </View>
    );
  }

  return (
    <View
      className={`flex-row items-center px-4 py-3.5 bg-white dark:bg-slate-900 ${
        !isLast ? "border-b border-slate-100 dark:border-slate-800" : ""
      } ${isPast ? "opacity-50" : ""}`}
    >
      <View className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center mr-3.5">
        <Ionicons name={icon} size={20} color={isDark ? "#94a3b8" : "#64748b"} />
      </View>
      <View className="flex-1 min-w-0 pr-2">
        <Text className="text-[15px] font-semibold text-slate-800 dark:text-slate-200 leading-tight">
          {name}
        </Text>
        {subtitle ? (
          <Text className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">{subtitle}</Text>
        ) : null}
      </View>
      <Text className="text-[15px] font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
        {displayTime}
      </Text>
    </View>
  );
}
