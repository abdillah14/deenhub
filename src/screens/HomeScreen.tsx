import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal, Pressable, ScrollView, Text, View, useColorScheme } from "react-native";

import { formatCountdown, getMockPrayerTimes, getNextPrayer } from "../lib/prayerTimes";
import { Screen } from "../components/Screen";
import { useAppStore } from "../store/appStore";
import type { ThemePreference } from "../store/appStore";

export function HomeScreen() {
  const { t } = useTranslation();
  const scheme = useColorScheme();
  const themePref = useAppStore((s) => s.themePreference);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const setThemePreference = useAppStore((s) => s.setThemePreference);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tick, setTick] = useState(0);

  const slots = useMemo(() => getMockPrayerTimes(), []);
  const next = useMemo(() => getNextPrayer(slots), [slots, tick]);

  useEffect(() => {
    const id = setInterval(() => setTick((x) => x + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const countdown =
    next && next.at.getTime() > Date.now()
      ? formatCountdown(next.at.getTime() - Date.now())
      : "—";

  const effectiveDark =
    themePref === "system" ? scheme === "dark" : themePref === "dark";

  return (
    <Screen>
      <ScrollView className="flex-1 px-5 pt-4" contentContainerStyle={{ paddingBottom: 32 }}>
        <View className="flex-row justify-between items-center mb-6">
          <View>
            <Text className="text-lg text-slate-500 dark:text-slate-400">{t("home.title")}</Text>
            <Text className="text-3xl font-bold text-primary dark:text-slate-100">{t("common.appName")}</Text>
          </View>
          <Pressable
            onPress={() => setSettingsOpen(true)}
            className="h-12 w-12 items-center justify-center rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            accessibilityRole="button"
            accessibilityLabel={t("home.settings")}
          >
            <Ionicons name="settings-outline" size={22} color={effectiveDark ? "#e2e8f0" : "#1e3a5f"} />
          </Pressable>
        </View>

        <View className="rounded-3xl bg-primary dark:bg-slate-800 p-6 mb-6 shadow-sm">
          <Text className="text-white/80 text-sm mb-1">{t("home.nextPrayer")}</Text>
          <Text className="text-white text-2xl font-bold mb-1">
            {next ? t(`prayer.${next.slot.key}`) : "—"}
          </Text>
          <Text className="text-accent-muted text-lg">
            {t("home.startsIn")}: {countdown}
          </Text>
        </View>

        <Text className="text-lg font-semibold text-primary dark:text-slate-100 mb-3">{t("home.allPrayers")}</Text>
        {slots.map((s) => (
          <View
            key={s.key}
            className="flex-row justify-between py-3 border-b border-slate-200 dark:border-slate-700"
          >
            <Text className="text-base text-slate-700 dark:text-slate-200">{t(`prayer.${s.key}`)}</Text>
            <Text className="text-base font-mono text-slate-900 dark:text-slate-100">{s.time}</Text>
          </View>
        ))}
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
              {(['light', 'dark', 'system'] as ThemePreference[]).map((th) => (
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
