import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Screen } from "../components/Screen";
import { useAppStore, type ThemePreference } from "../store/appStore";
import type { AppLanguage } from "../i18n";

const LANGUAGES: { code: AppLanguage; label: string; flag: string }[] = [
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "sw", label: "Swahili", flag: "🇹🇿" },
  { code: "fr", label: "Français", flag: "🇫🇷" },
];

const THEMES: { value: ThemePreference; icon: keyof typeof Ionicons.glyphMap; label: string }[] = [
  { value: "light", icon: "sunny-outline", label: "Light" },
  { value: "dark", icon: "moon-outline", label: "Dark" },
  { value: "system", icon: "phone-portrait-outline", label: "System" },
];

export function SettingsScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const language = useAppStore((s) => s.language);
  const themePreference = useAppStore((s) => s.themePreference);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const setThemePreference = useAppStore((s) => s.setThemePreference);
  const isDark = themePreference === "system" ? scheme === "dark" : themePreference === "dark";

  return (
    <Screen edges={["left", "right"]} showHeader showBack headerTitle={t("home.settings")}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5 pt-4">
          {/* Language */}
          <View className="mb-8">
            <View className="flex-row items-center gap-2 mb-4">
              <Ionicons name="language-outline" size={20} color="#15803d" />
              <Text className="text-[16px] font-bold text-slate-800 dark:text-slate-100">
                {t("home.language")}
              </Text>
            </View>
            <View className="gap-2">
              {LANGUAGES.map(({ code, label, flag }) => {
                const active = language === code;
                return (
                  <Pressable
                    key={code}
                    onPress={() => void setLanguage(code)}
                    className={`flex-row items-center justify-between rounded-2xl border px-4 py-4 active:opacity-80 ${
                      active
                        ? "bg-green-50 dark:bg-green-900/20 border-green-300 dark:border-green-700"
                        : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <View className="flex-row items-center gap-3">
                      <Text className="text-[22px]">{flag}</Text>
                      <Text className={`text-[15px] font-semibold ${active ? "text-green-700 dark:text-green-400" : "text-slate-700 dark:text-slate-200"}`}>
                        {label}
                      </Text>
                    </View>
                    {active && (
                      <View className="h-6 w-6 rounded-full bg-green-600 items-center justify-center">
                        <Ionicons name="checkmark" size={14} color="#fff" />
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Theme */}
          <View className="mb-8">
            <View className="flex-row items-center gap-2 mb-4">
              <Ionicons name="color-palette-outline" size={20} color="#15803d" />
              <Text className="text-[16px] font-bold text-slate-800 dark:text-slate-100">
                {t("home.theme")}
              </Text>
            </View>
            <View className="flex-row gap-3">
              {THEMES.map(({ value, icon, label }) => {
                const active = themePreference === value;
                return (
                  <Pressable
                    key={value}
                    onPress={() => void setThemePreference(value)}
                    className={`flex-1 items-center rounded-2xl border py-4 gap-2 active:opacity-80 ${
                      active
                        ? "bg-green-50 dark:bg-green-900/20 border-green-300 dark:border-green-700"
                        : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <Ionicons
                      name={icon}
                      size={22}
                      color={active ? "#15803d" : isDark ? "#94a3b8" : "#64748b"}
                    />
                    <Text className={`text-[12px] font-semibold ${active ? "text-green-700 dark:text-green-400" : "text-slate-600 dark:text-slate-300"}`}>
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}
