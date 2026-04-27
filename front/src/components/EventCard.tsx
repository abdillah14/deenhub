import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import type { IslamicEvent } from "../utils/hijriUtils";
import { hijriToGregorian } from "../utils/hijriUtils";
import { getHijriMonthName } from "../utils/hijriMonths";
import type { AppLanguage } from "../i18n";

const EVENT_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  newYear:  "moon-outline",
  ashura:   "water-outline",
  mawlid:   "heart-outline",
  ramadan:  "moon",
  laylat:   "sparkles",
  eidFitr:  "gift-outline",
  arafah:   "earth-outline",
  eidAdha:  "leaf-outline",
};

type Props = {
  event: IslamicEvent;
  hijriYear: number;
  isDark: boolean;
  lang: AppLanguage;
};

export function EventCard({ event, hijriYear, isDark, lang }: Props) {
  const { t } = useTranslation();
  const gDate = hijriToGregorian(event.hijriDay, event.hijriMonth, hijriYear);
  const monthName = getHijriMonthName(event.hijriMonth, lang);

  const shortDate = gDate.toLocaleDateString("en-GB", { month: "short", day: "numeric" });
  const iconName = EVENT_ICONS[event.key] ?? "calendar-outline";

  return (
    <View
      className={`flex-row items-center rounded-2xl px-4 py-3 mb-3 border-l-4 border-green-600 ${
        isDark ? "bg-slate-800" : "bg-white"
      }`}
      style={{ elevation: 1 }}
    >
      <View className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 items-center justify-center mr-3">
        <Ionicons name={iconName} size={20} color="#15803d" />
      </View>
      <View className="flex-1">
        <Text className={`text-sm font-bold ${isDark ? "text-slate-100" : "text-slate-900"}`}>
          {event.hijriDay} {monthName}
        </Text>
        <Text className={`text-xs mt-0.5 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
          {t(`calendar.events.${event.key}`)}
        </Text>
      </View>
      <Text className="text-xs font-semibold text-green-600 dark:text-green-400">{shortDate}</Text>
    </View>
  );
}
