import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, ScrollView, Text, View, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Screen } from "../../components/Screen";
import { PrayerCard } from "../../components/PrayerCard";
import { WeeklyCalendar } from "../../components/WeeklyCalendar";
import { usePrayerStore, PRAYER_NAMES, type PrayerStatus } from "../../store/prayerStore";
import { useAppStore } from "../../store/appStore";
import { todayStr, readableDate } from "../../utils/dateHelpers";
import { getMockPrayerTimes, getNextPrayer, isPrayerTimePast } from "../../lib/prayerTimes";
import type { PrayerName } from "../../types/prayer";

export function TodayScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const themePref = useAppStore((s) => s.themePreference);
  const isDark = themePref === "system" ? scheme === "dark" : themePref === "dark";

  const hydrated = usePrayerStore((s) => s.hydrated);
  const hydrate = usePrayerStore((s) => s.hydrate);
  const autoMarkMissed = usePrayerStore((s) => s.autoMarkMissed);
  const markPrayer = usePrayerStore((s) => s.markPrayer);
  const getTodayLog = usePrayerStore((s) => s.getTodayLog);
  const getWeeklyCompletion = usePrayerStore((s) => s.getWeeklyCompletion);
  const getWeeklyStats = usePrayerStore((s) => s.getWeeklyStats);

  const [now, setNow] = useState(() => new Date());

  // Real prayer times — same source as HomeScreen
  const slots = useMemo(() => getMockPrayerTimes(), []);
  // Map PrayerName → HH:mm (excludes sunrise)
  const prayerTimeMap = useMemo(() => {
    const map: Partial<Record<PrayerName, string>> = {};
    for (const slot of slots) {
      if (slot.key !== "sunrise") map[slot.key as PrayerName] = slot.time;
    }
    return map as Record<PrayerName, string>;
  }, [slots]);

  const nextPrayer = useMemo(() => getNextPrayer(slots, now), [slots, now]);

  useEffect(() => {
    void hydrate().then(() => autoMarkMissed());
  }, [hydrate, autoMarkMissed]);

  // Tick every 60s to refresh isUpcoming state and auto-mark missed prayers
  useEffect(() => {
    if (!hydrated) return;
    const id = setInterval(() => {
      autoMarkMissed();
      setNow(new Date());
    }, 60_000);
    return () => clearInterval(id);
  }, [hydrated, autoMarkMissed]);

  const today = todayStr();

  // Stable per-prayer callbacks
  const markFajr    = useCallback((s: PrayerStatus) => markPrayer(today, "fajr",    s), [today, markPrayer]);
  const markDhuhr   = useCallback((s: PrayerStatus) => markPrayer(today, "dhuhr",   s), [today, markPrayer]);
  const markAsr     = useCallback((s: PrayerStatus) => markPrayer(today, "asr",     s), [today, markPrayer]);
  const markMaghrib = useCallback((s: PrayerStatus) => markPrayer(today, "maghrib", s), [today, markPrayer]);
  const markIsha    = useCallback((s: PrayerStatus) => markPrayer(today, "isha",    s), [today, markPrayer]);

  const MARK_FNS: Record<string, (s: PrayerStatus) => void> = {
    fajr: markFajr, dhuhr: markDhuhr, asr: markAsr, maghrib: markMaghrib, isha: markIsha,
  };

  if (!hydrated) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#15803d" />
      </View>
    );
  }

  const todayLog = getTodayLog();
  const weeklyDays = getWeeklyCompletion();
  const { total, pct, streak } = getWeeklyStats();
  const todayCount = PRAYER_NAMES.filter((p) => todayLog.prayers[p]?.status === "prayed").length;

  return (
    <Screen>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
      >
        {/* Header */}
        <View className="px-4 pt-4 pb-2">
          <Text className="text-[24px] font-bold text-green-700 dark:text-green-400">{t("tracker.title")}</Text>
          <Text className="text-[13px] text-slate-500 dark:text-slate-400 mt-0.5">
            {t("tracker.subtitle")}
          </Text>
        </View>

        {/* Next prayer banner */}
        {nextPrayer && (
          <View className="mx-4 mb-3 rounded-2xl bg-green-700 px-4 py-3 flex-row items-center justify-between">
            <View>
              <Text className="text-[10px] font-bold uppercase tracking-widest text-green-200 mb-0.5">
                {t("home.nextPrayer")}
              </Text>
              <Text className="text-[18px] font-bold text-white">
                {t(`prayer.${nextPrayer.slot.key}`)}
              </Text>
            </View>
            <View className="items-end">
              <Text className="text-[22px] font-bold text-white tabular-nums">
                {nextPrayer.slot.time}
              </Text>
              <Text className="text-[11px] text-green-200 mt-0.5">
                {isPrayerTimePast(nextPrayer.slot, now) ? "now" : "upcoming"}
              </Text>
            </View>
          </View>
        )}

        {/* Weekly dots */}
        <View className="mb-4">
          <WeeklyCalendar days={weeklyDays} />
        </View>

        {/* Stats row */}
        <View className="flex-row mx-4 gap-3 mb-5">
          <StatCard icon="flame-outline" iconColor="#f97316" label={t("tracker.streak")} value={t("tracker.streakDays", { count: streak })} isDark={isDark} />
          <StatCard icon="checkmark-circle-outline" iconColor="#15803d" label={t("tracker.prayed")} value={t("tracker.totalOf", { count: total })} isDark={isDark} />
          <StatCard icon="stats-chart-outline" iconColor="#6366f1" label={t("tracker.completion")} value={t("tracker.pct", { value: pct })} isDark={isDark} />
        </View>

        {/* Today section */}
        <View className="px-4 mb-3 flex-row items-center justify-between">
          <View>
            <Text className="text-[18px] font-bold text-slate-900 dark:text-slate-50">{t("tracker.todayPrayers")}</Text>
            <Text className="text-[12px] text-slate-400 dark:text-slate-500 mt-0.5">{readableDate(today)}</Text>
          </View>
          <View className={`px-3 py-1.5 rounded-full ${todayCount === 5 ? "bg-green-600" : "bg-slate-200 dark:bg-slate-700"}`}>
            <Text className={`text-[12px] font-bold ${todayCount === 5 ? "text-white" : "text-slate-600 dark:text-slate-300"}`}>
              {todayCount}/5
            </Text>
          </View>
        </View>

        {PRAYER_NAMES.map((prayer) => (
          <PrayerCard
            key={prayer}
            prayer={prayer}
            entry={todayLog.prayers[prayer]}
            date={today}
            time={prayerTimeMap[prayer]}
            now={now}
            onMark={MARK_FNS[prayer]}
          />
        ))}

        {/* Spiritual growth */}
        <View
          className="mx-4 mt-4 rounded-2xl bg-green-700 px-5 py-5"
          style={{ shadowColor: "#15803d", shadowOpacity: 0.3, shadowRadius: 12, elevation: 4 }}
        >
          <View className="flex-row items-start gap-3 mb-2">
            <Ionicons name="sparkles" size={20} color="#fff" />
            <Text className="text-[16px] font-bold text-white flex-1">{t("tracker.growthTitle")}</Text>
          </View>
          <Text className="text-[12px] text-green-100 leading-5">
            {t("tracker.growthQuote")}
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
}

function StatCard({ icon, iconColor, label, value, isDark }: {
  icon: keyof typeof Ionicons.glyphMap; iconColor: string;
  label: string; value: string; isDark: boolean;
}) {
  return (
    <View
      className="flex-1 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 px-3 py-3 items-center"
      style={{ shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 }}
    >
      <Ionicons name={icon} size={20} color={iconColor} />
      <Text className="text-[15px] font-bold text-slate-900 dark:text-slate-50 mt-1">{value}</Text>
      <Text className="text-[10px] text-slate-400 dark:text-slate-500 text-center mt-0.5">{label}</Text>
    </View>
  );
}
