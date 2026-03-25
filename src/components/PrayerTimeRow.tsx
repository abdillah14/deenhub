import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { Text, View, useColorScheme } from "react-native";

import type { PrayerKey } from "../lib/prayerTimes";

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
  time: string;
  prayerKey: PrayerKey;
  isNext: boolean;
  isPast: boolean;
  isLast?: boolean;
};

export function PrayerTimeRow({ name, time, prayerKey, isNext, isPast, isLast }: Props) {
  const { t } = useTranslation();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const icon = ICONS[prayerKey];
  const dimmed = isPast && !isNext;
  const iconColor = isNext ? (isDark ? "#e8d48b" : "#c9a227") : isDark ? "#94a3b8" : "#64748b";

  return (
    <View
      className={`flex-row items-center px-4 py-3.5 ${
        !isLast ? "border-b border-slate-200/90 dark:border-slate-700/70" : ""
      } ${
        isNext
          ? "bg-primary/[0.06] dark:bg-primary/15 border-l-[3px] border-l-accent"
          : "bg-white dark:bg-slate-800/40"
      } ${dimmed ? "opacity-50" : ""}`}
    >
      <View
        className={`h-10 w-10 rounded-full items-center justify-center mr-3.5 ${
          isNext ? "bg-primary/12 dark:bg-primary/30 ring-1 ring-accent/35" : "bg-slate-100 dark:bg-slate-700/70"
        }`}
      >
        <Ionicons name={icon} size={20} color={iconColor} />
      </View>
      <View className="flex-1 min-w-0 pr-2">
        <Text
          className={`text-[15px] font-semibold leading-tight ${
            isNext ? "text-primary dark:text-slate-100" : "text-slate-800 dark:text-slate-200"
          }`}
          numberOfLines={1}
        >
          {name}
        </Text>
        {isNext && (
          <Text className="text-[11px] font-semibold text-accent mt-1 uppercase tracking-[0.12em]">
            {t("home.nextBadge")}
          </Text>
        )}
      </View>
      <Text
        className={`text-[17px] font-semibold tabular-nums tracking-tight ${
          isNext ? "text-primary dark:text-slate-100" : "text-slate-700 dark:text-slate-300"
        }`}
      >
        {time}
      </Text>
    </View>
  );
}
