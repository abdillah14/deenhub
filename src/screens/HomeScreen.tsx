import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal, Pressable, ScrollView, Text, View, useColorScheme } from "react-native";

import { PrayerTimeRow } from "../components/PrayerTimeRow";
import { Screen } from "../components/Screen";
import type { PrayerKey } from "../lib/prayerTimes";
import {
  formatCountdown,
  getCountdownParts,
  getMockPrayerTimes,
  getNextPrayer,
  isPrayerTimePast,
} from "../lib/prayerTimes";
import { useAppStore } from "../store/appStore";
import type { ThemePreference } from "../store/appStore";

const HERO_ICONS: Record<PrayerKey, keyof typeof Ionicons.glyphMap> = {
  fajr: "moon-outline",
  sunrise: "sunny-outline",
  dhuhr: "sunny",
  asr: "partly-sunny-outline",
  maghrib: "flash-outline",
  isha: "moon",
};

function localeForAppLanguage(lang: string): string {
  if (lang === "sw") return "sw-TZ";
  if (lang === "fr") return "fr-FR";
  return "en-GB";
}

function CountdownSegments({
  ms,
  labels,
  heading,
}: {
  ms: number;
  labels: { h: string; m: string; s: string };
  heading: string;
}) {
  const { h, m, s } = getCountdownParts(ms);
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <View className="mt-5">
      <Text className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/55 text-center mb-3">
        {heading}
      </Text>
      <View className="flex-row justify-center gap-2">
        <View className="min-w-[68px] rounded-2xl bg-black/15 border border-white/15 px-2.5 py-2.5 items-center">
          <Text className="text-[28px] font-bold text-white tabular-nums tracking-tight">{pad(h)}</Text>
          <Text className="text-[9px] uppercase tracking-[0.14em] text-white/50 mt-1 font-semibold">{labels.h}</Text>
        </View>
        <View className="min-w-[68px] rounded-2xl bg-black/15 border border-white/15 px-2.5 py-2.5 items-center">
          <Text className="text-[28px] font-bold text-white tabular-nums tracking-tight">{pad(m)}</Text>
          <Text className="text-[9px] uppercase tracking-[0.14em] text-white/50 mt-1 font-semibold">{labels.m}</Text>
        </View>
        <View className="min-w-[68px] rounded-2xl bg-accent/20 border border-accent/40 px-2.5 py-2.5 items-center">
          <Text className="text-[28px] font-bold text-accent-muted tabular-nums tracking-tight">{pad(s)}</Text>
          <Text className="text-[9px] uppercase tracking-[0.14em] text-white/50 mt-1 font-semibold">{labels.s}</Text>
        </View>
      </View>
    </View>
  );
}

export function HomeScreen() {
  const { t } = useTranslation();
  const scheme = useColorScheme();
  const language = useAppStore((s) => s.language);
  const themePref = useAppStore((s) => s.themePreference);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const setThemePreference = useAppStore((s) => s.setThemePreference);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tick, setTick] = useState(0);
  const [now, setNow] = useState(() => new Date());

  const slots = useMemo(() => getMockPrayerTimes(), []);
  const next = useMemo(() => getNextPrayer(slots, now), [slots, now, tick]);

  useEffect(() => {
    const id = setInterval(() => {
      const n = new Date();
      setNow(n);
      setTick((x) => x + 1);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const countdownMs = next ? Math.max(0, next.at.getTime() - now.getTime()) : 0;

  const countdownCompact = next && countdownMs > 0 ? formatCountdown(countdownMs) : next ? "0:00" : "—";

  const effectiveDark = themePref === "system" ? scheme === "dark" : themePref === "dark";

  const dateLabel = useMemo(() => {
    return new Date().toLocaleDateString(localeForAppLanguage(language), {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
  }, [language, tick]);

  const nextKey = next?.slot.key;
  const heroIcon = nextKey ? HERO_ICONS[nextKey] : "time-outline";

  const countdownLabels = { h: t("home.countdownH"), m: t("home.countdownM"), s: t("home.countdownS") };

  return (
    <Screen>
      <ScrollView
        className="flex-1 px-5 pt-2"
        contentContainerStyle={{ paddingBottom: 44 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row justify-between items-start mb-6 pb-4 border-b border-slate-200/80 dark:border-slate-700/80">
          <View className="flex-1 pr-3">
            <Text className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-[0.2em]">
              {t("home.prayerTimesSubtitle")}
            </Text>
            <Text className="text-[30px] font-bold text-primary dark:text-slate-100 mt-1 leading-tight">
              {t("common.appName")}
            </Text>
            <View className="flex-row items-center mt-2 gap-1.5">
              <Ionicons name="calendar-outline" size={14} color={effectiveDark ? "#94a3b8" : "#64748b"} />
              <Text className="text-sm text-slate-600 dark:text-slate-400 font-medium">{dateLabel}</Text>
            </View>
          </View>
          <Pressable
            onPress={() => setSettingsOpen(true)}
            className="h-11 w-11 items-center justify-center rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm active:opacity-80"
            accessibilityRole="button"
            accessibilityLabel={t("home.settings")}
          >
            <Ionicons name="settings-outline" size={21} color={effectiveDark ? "#e2e8f0" : "#1e3a5f"} />
          </Pressable>
        </View>

        <View className="rounded-3xl overflow-hidden mb-7 border border-accent/35 dark:border-accent/25 shadow-lg shadow-primary/15">
          <View className="h-1 bg-accent" />
          <View
            className="bg-primary dark:bg-primary-dark px-5 pt-5 pb-6"
            accessibilityRole="summary"
            accessibilityLabel={
              next
                ? `${t("home.nextPrayer")}: ${t(`prayer.${next.slot.key}`)}. ${t("home.timeRemaining")}.`
                : undefined
            }
          >
            <View className="flex-row items-start justify-between gap-3 mb-5">
              <Text className="text-white/80 text-[11px] font-bold uppercase tracking-[0.22em] pt-0.5">
                {t("home.nextPrayer")}
              </Text>
              <View className="rounded-full bg-black/20 px-3 py-1.5 border border-white/20">
                <Text
                  className="text-accent-muted text-xs font-bold tabular-nums tracking-wide"
                  accessibilityLiveRegion="polite"
                >
                  {countdownCompact}
                </Text>
              </View>
            </View>

            <View className="flex-row items-center">
              <View className="h-[72px] w-[72px] rounded-2xl bg-white/10 border border-white/20 items-center justify-center mr-4 shadow-inner">
                <Ionicons name={heroIcon} size={36} color="#e8d48b" />
              </View>
              <View className="flex-1 min-w-0">
                <Text className="text-white text-[26px] font-bold leading-tight" numberOfLines={1}>
                  {next ? t(`prayer.${next.slot.key}`) : "—"}
                </Text>
                {next ? (
                  <View className="flex-row items-baseline flex-wrap gap-x-2 mt-2">
                    <Text className="text-white/65 text-sm font-medium">{t("home.adhanLabel")}</Text>
                    <Text className="text-accent-muted text-xl font-bold tabular-nums tracking-tight">
                      {next.slot.time}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>

            {next ? (
              <CountdownSegments
                ms={countdownMs}
                labels={countdownLabels}
                heading={t("home.timeRemaining")}
              />
            ) : (
              <Text className="text-center text-white/65 mt-6 text-sm font-medium">{t("home.noNextPrayer")}</Text>
            )}
          </View>
        </View>

        <View className="flex-row items-center justify-between mb-2 px-0.5">
          <View className="flex-row items-center gap-2">
            <View className="h-8 w-8 rounded-lg bg-primary/10 dark:bg-primary/25 items-center justify-center">
              <Ionicons name="time-outline" size={18} color={effectiveDark ? "#e8d48b" : "#1e3a5f"} />
            </View>
            <View>
              <Text className="text-lg font-bold text-primary dark:text-slate-100 leading-tight">
                {t("home.scheduleTitle")}
              </Text>
              <Text className="text-[11px] font-medium text-slate-500 dark:text-slate-500 mt-0.5">
                {t("home.scheduleSubtitle", { count: slots.length })}
              </Text>
            </View>
          </View>
        </View>

        <View className="flex-row items-start gap-2 mb-3 px-0.5 pl-1">
          <Ionicons name="information-circle-outline" size={15} color={effectiveDark ? "#64748b" : "#94a3b8"} />
          <Text className="text-[11px] text-slate-500 dark:text-slate-500 leading-snug flex-1 font-medium">
            {t("home.mockDataNote")}
          </Text>
        </View>

        <View className="rounded-2xl overflow-hidden border border-slate-200/90 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/40 shadow-sm">
          {slots.map((s, index) => {
            const isNext = nextKey === s.key;
            const isPast = isPrayerTimePast(s, now);
            return (
              <PrayerTimeRow
                key={s.key}
                prayerKey={s.key}
                name={t(`prayer.${s.key}`)}
                time={s.time}
                isNext={isNext}
                isPast={isPast}
                isLast={index === slots.length - 1}
              />
            );
          })}
        </View>
      </ScrollView>

      <Modal visible={settingsOpen} animationType="slide" transparent>
        <Pressable className="flex-1 bg-black/40 justify-end" onPress={() => setSettingsOpen(false)}>
          <Pressable
            className="rounded-t-3xl bg-white dark:bg-slate-900 px-6 pt-6 pb-10"
            onPress={(e) => e.stopPropagation()}
          >
            <Text className="text-xl font-bold text-primary dark:text-slate-100 mb-4">{t("home.settings")}</Text>
            <Text className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-2">{t("home.language")}</Text>
            <View className="flex-row flex-wrap gap-2 mb-6">
              {(
                [
                  { code: "en" as const, labelKey: "language.english" },
                  { code: "sw" as const, labelKey: "language.swahili" },
                  { code: "fr" as const, labelKey: "language.french" },
                ] as const
              ).map(({ code, labelKey }) => (
                <Pressable
                  key={code}
                  onPress={() => void setLanguage(code)}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2"
                >
                  <Text className="text-slate-800 dark:text-slate-200">{t(labelKey)}</Text>
                </Pressable>
              ))}
            </View>
            <Text className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-2">{t("home.theme")}</Text>
            <View className="flex-row flex-wrap gap-2">
              {(["light", "dark", "system"] as ThemePreference[]).map((th) => (
                <Pressable
                  key={th}
                  onPress={() => void setThemePreference(th)}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2"
                >
                  <Text className="text-slate-800 dark:text-slate-200">
                    {th === "light" ? t("home.themeLight") : th === "dark" ? t("home.themeDark") : t("home.themeSystem")}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </Screen>
  );
}
