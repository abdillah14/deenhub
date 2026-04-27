import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { CommonActions } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Pressable, Text, View, useColorScheme,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { AppLanguage } from "../i18n";
import type { RootStackParamList } from "../navigation/RootNavigator";
import { useAppStore } from "../store/appStore";

type Props = NativeStackScreenProps<RootStackParamList, "Language">;

type Option = {
  lang: AppLanguage;
  labelKey: string;
  nativeLabel: string;   // label in that language itself
  flag: string;          // region code for display
  greeting: string;      // short greeting in that language
};

const OPTIONS: Option[] = [
  {
    lang: "en",
    labelKey: "language.english",
    nativeLabel: "English",
    flag: "EN",
    greeting: "Welcome",
  },
  {
    lang: "sw",
    labelKey: "language.swahili",
    nativeLabel: "Kiswahili",
    flag: "SW",
    greeting: "Karibu",
  },
  {
    lang: "fr",
    labelKey: "language.french",
    nativeLabel: "Français",
    flag: "FR",
    greeting: "Bienvenue",
  },
];

export function LanguageScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const themePref = useAppStore((s) => s.themePreference);
  const isDark = themePref === "system" ? scheme === "dark" : themePref === "dark";
  const completeSetup = useAppStore((s) => s.completeSetup);

  const [selected, setSelected] = useState<AppLanguage | null>(null);

  const pick = async (lang: AppLanguage) => {
    setSelected(lang);
    await completeSetup(lang);
    navigation.dispatch(
      CommonActions.reset({ index: 0, routes: [{ name: "Main" }] }),
    );
  };

  return (
    <View
      className="flex-1 bg-white dark:bg-slate-950"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
    >
      {/* ── Top decoration strip ── */}
      <View className="h-1.5 w-full bg-green-700" />

      <View className="flex-1 px-6 justify-center">
        {/* ── Icon + heading ── */}
        <View className="items-center mb-10">
          <View
            className="h-20 w-20 rounded-3xl bg-green-700 items-center justify-center mb-5"
            style={{ shadowColor: "#15803d", shadowOpacity: 0.35, shadowRadius: 16, elevation: 8 }}
          >
            <Ionicons name="language" size={38} color="#fff" />
          </View>
          <Text className="text-[28px] font-bold text-slate-900 dark:text-slate-50 text-center mb-2">
            {t("language.title")}
          </Text>
          <Text className="text-[14px] text-slate-400 dark:text-slate-500 text-center leading-5">
            {t("language.subtitle")}
          </Text>
        </View>

        {/* ── Language options ── */}
        <View className="gap-3">
          {OPTIONS.map((opt) => {
            const isActive = selected === opt.lang;
            return (
              <Pressable
                key={opt.lang}
                onPress={() => void pick(opt.lang)}
                android_ripple={{ color: "rgba(21,128,61,0.1)" }}
                className={`flex-row items-center rounded-2xl border px-5 py-4 active:opacity-90 ${
                  isActive
                    ? "bg-green-700 border-green-700"
                    : isDark
                    ? "bg-slate-900 border-slate-700"
                    : "bg-white border-slate-200"
                }`}
                style={{
                  shadowColor: isActive ? "#15803d" : "#000",
                  shadowOpacity: isActive ? 0.25 : 0.04,
                  shadowRadius: isActive ? 10 : 4,
                  elevation: isActive ? 4 : 1,
                }}
              >
                {/* Flag badge */}
                <View
                  className={`h-12 w-12 rounded-xl items-center justify-center mr-4 ${
                    isActive ? "bg-white/20" : isDark ? "bg-slate-800" : "bg-slate-100"
                  }`}
                >
                  <Text
                    className={`text-[13px] font-black ${
                      isActive ? "text-white" : "text-green-700 dark:text-green-400"
                    }`}
                  >
                    {opt.flag}
                  </Text>
                </View>

                {/* Labels */}
                <View className="flex-1">
                  <Text
                    className={`text-[16px] font-bold ${
                      isActive ? "text-white" : "text-slate-900 dark:text-slate-50"
                    }`}
                  >
                    {opt.nativeLabel}
                  </Text>
                  <Text
                    className={`text-[12px] mt-0.5 ${
                      isActive ? "text-green-100" : "text-slate-400 dark:text-slate-500"
                    }`}
                  >
                    {opt.greeting}
                  </Text>
                </View>

                {/* Check or arrow */}
                {isActive ? (
                  <View className="h-7 w-7 rounded-full bg-white/25 items-center justify-center">
                    <Ionicons name="checkmark" size={16} color="#fff" />
                  </View>
                ) : (
                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={isDark ? "#475569" : "#cbd5e1"}
                  />
                )}
              </Pressable>
            );
          })}
        </View>

        {/* ── Footer note ── */}
        <View className="flex-row items-center justify-center gap-2 mt-10">
          <Ionicons name="information-circle-outline" size={14} color={isDark ? "#475569" : "#94a3b8"} />
          <Text className="text-[12px] text-slate-400 dark:text-slate-500">
            You can change this anytime in Settings
          </Text>
        </View>
      </View>
    </View>
  );
}
