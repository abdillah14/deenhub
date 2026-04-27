import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View, useColorScheme } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppStore } from "../store/appStore";
import { Screen } from "../components/Screen";
import { TodayScreen } from "./tracker/TodayScreen";
import { MonthlyStatsScreen } from "./tracker/MonthlyStatsScreen";
import { AchievementsScreen } from "./tracker/AchievementsScreen";

type Tab = "today" | "monthly" | "achievements";

const TAB_ICONS: Record<Tab, keyof typeof Ionicons.glyphMap> = {
  today:        "today-outline",
  monthly:      "stats-chart-outline",
  achievements: "trophy-outline",
};

export function PrayerTrackerScreen() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<Tab>("today");
  const scheme = useColorScheme();
  const themePref = useAppStore((s) => s.themePreference);
  const isDark = themePref === "system" ? scheme === "dark" : themePref === "dark";

  const TABS: { key: Tab; label: string }[] = [
    { key: "today",        label: t("tracker.tabToday") },
    { key: "monthly",      label: t("tracker.tabMonthly") },
    { key: "achievements", label: t("tracker.tabBadges") },
  ];

  return (
    <Screen edges={["left", "right"]} showHeader>
      {/* ── Tab pills ── */}
      <View className="flex-row px-4 pt-3 pb-2 gap-2 border-b border-slate-100 dark:border-slate-800">
        {TABS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              className={`flex-1 flex-row items-center justify-center gap-1.5 py-2 rounded-xl ${
                active ? "bg-green-700" : isDark ? "bg-slate-800" : "bg-slate-100"
              }`}
            >
              <Ionicons
                name={TAB_ICONS[tab.key]}
                size={16}
                color={active ? "#fff" : isDark ? "#94a3b8" : "#64748b"}
              />
              <Text
                className={`text-[12px] font-bold ${
                  active ? "text-white" : "text-slate-500 dark:text-slate-400"
                }`}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* ── Active screen content ── */}
      <View className="flex-1">
        {activeTab === "today"        && <TodayScreen />}
        {activeTab === "monthly"      && <MonthlyStatsScreen />}
        {activeTab === "achievements" && <AchievementsScreen />}
      </View>
    </Screen>
  );
}
