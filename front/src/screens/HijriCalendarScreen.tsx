import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View, useColorScheme } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppHeader } from "../components/AppHeader";
import { CalendarGrid } from "../components/CalendarGrid";
import { EventCard } from "../components/EventCard";
import { useAppStore } from "../store/appStore";
import {
  buildHijriCalendarGrid,
  getCurrentHijriDate,
  getIslamicEvents,
  nextHijriMonth,
  prevHijriMonth,
} from "../utils/hijriUtils";
import { getHijriMonthName } from "../utils/hijriMonths";

export function HijriCalendarScreen() {
  const { t } = useTranslation();
  const language = useAppStore((s) => s.language);
  const themePref = useAppStore((s) => s.themePreference);
  const scheme = useColorScheme();
  const isDark = themePref === "system" ? scheme === "dark" : themePref === "dark";
  const todayHijri = getCurrentHijriDate();
  const [selectedMonth, setSelectedMonth] = useState(todayHijri.month);
  const [selectedYear, setSelectedYear] = useState(todayHijri.year);

  const calendarDays = buildHijriCalendarGrid(selectedMonth, selectedYear);
  const monthEvents = getIslamicEvents(selectedMonth, selectedYear);
  const monthName = getHijriMonthName(selectedMonth, language);

  const handlePrev = () => {
    const { month, year } = prevHijriMonth(selectedMonth, selectedYear);
    setSelectedMonth(month);
    setSelectedYear(year);
  };

  const handleNext = () => {
    const { month, year } = nextHijriMonth(selectedMonth, selectedYear);
    setSelectedMonth(month);
    setSelectedYear(year);
  };

  const handleToday = () => {
    setSelectedMonth(todayHijri.month);
    setSelectedYear(todayHijri.year);
  };

  const isCurrentMonth =
    selectedMonth === todayHijri.month && selectedYear === todayHijri.year;

  const todayGregorian = new Date();
  const gregorianRange = `${todayGregorian.toLocaleDateString(language === "sw" ? "sw-TZ" : language === "fr" ? "fr-FR" : "en-GB", { month: "short" })} - ${calendarDays[calendarDays.length - 1]?.gregorianDate.toLocaleDateString(language === "sw" ? "sw-TZ" : language === "fr" ? "fr-FR" : "en-GB", { month: "short", year: "numeric" })}`;

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950" edges={["left", "right"]}>
      <AppHeader title={t("calendar.title")} showBack />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        {/* Header with month navigation */}
        <View className="px-5 pt-4 pb-3">
          <View className="flex-row items-center justify-between mb-1">
            <Pressable
              onPress={handlePrev}
              className="h-9 w-9 items-center justify-center rounded-full bg-white dark:bg-slate-800 active:opacity-70"
            >
              <Ionicons
                name="chevron-back"
                size={20}
                color={isDark ? "#e2e8f0" : "#1e3a5f"}
              />
            </Pressable>

            <View className="items-center">
              <Text className="text-xl font-bold text-green-700 dark:text-green-400">
                {monthName} {selectedYear}
              </Text>
              <Text className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {gregorianRange}
              </Text>
            </View>

            <Pressable
              onPress={handleNext}
              className="h-9 w-9 items-center justify-center rounded-full bg-white dark:bg-slate-800 active:opacity-70"
            >
              <Ionicons
                name="chevron-forward"
                size={20}
                color={isDark ? "#e2e8f0" : "#1e3a5f"}
              />
            </Pressable>
          </View>

          {!isCurrentMonth && (
            <Pressable
              onPress={handleToday}
              className="mt-2 self-center px-4 py-1.5 rounded-full bg-green-600 active:opacity-80"
            >
              <Text className="text-xs font-semibold text-white">
                {t("calendar.today")}
              </Text>
            </Pressable>
          )}
        </View>

        {/* Today card */}
        <View className="mx-5 mb-4 p-4 rounded-2xl bg-gradient-to-br from-green-600 to-green-700 dark:from-green-700 dark:to-green-800">
          <Text className="text-xs font-semibold text-green-100 mb-1">
            {t("calendar.todayInHijri")}
          </Text>
          <Text className="text-2xl font-bold text-white">
            {todayHijri.day} {getHijriMonthName(todayHijri.month, language)} {todayHijri.year}
          </Text>
          <Text className="text-xs text-green-100 mt-1">
            {todayGregorian.toLocaleDateString(
              language === "sw" ? "sw-TZ" : language === "fr" ? "fr-FR" : "en-GB",
              { weekday: "long", year: "numeric", month: "long", day: "numeric" }
            )}
          </Text>
        </View>

        {/* Calendar grid */}
        <View className="mx-5 mb-4 p-3 rounded-2xl bg-white dark:bg-slate-900">
          <CalendarGrid days={calendarDays} isDark={isDark} />
        </View>

        {/* Events section */}
        {monthEvents.length > 0 && (
          <View className="mx-5 mb-4">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-base font-bold text-slate-900 dark:text-slate-100">
                {t("calendar.significantDates")}
              </Text>
            </View>
            {monthEvents.map((event) => (
              <EventCard
                key={event.key}
                event={event}
                hijriYear={selectedYear}
                isDark={isDark}
                lang={language}
              />
            ))}
          </View>
        )}

        {/* Wisdom card */}
        <View className="mx-5 p-4 rounded-2xl bg-green-700 dark:bg-green-800">
          <Text className="text-sm font-bold text-white mb-2">
            {t("calendar.wisdom")}
          </Text>
          <Text className="text-xs text-green-50 leading-5 italic">
            {t("calendar.wisdomText")}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
