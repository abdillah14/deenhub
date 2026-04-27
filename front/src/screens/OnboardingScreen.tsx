import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { Image, Pressable, ScrollView, Text, View, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { RootStackParamList } from "../navigation/RootNavigator";
import { useAppStore } from "../store/appStore";

type Props = NativeStackScreenProps<RootStackParamList, "Onboarding">;

const LOGO = require("../../assets/logo.png");

type Feature = {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  bg: string;
  title: string;
  desc: string;
};

const FEATURES: Feature[] = [
  {
    icon: "time-outline",
    color: "#15803d",
    bg: "#dcfce7",
    title: "Prayer Times",
    desc: "Accurate daily Salah schedule with live countdown to the next prayer",
  },
  {
    icon: "checkmark-done-outline",
    color: "#6366f1",
    bg: "#ede9fe",
    title: "Prayer Tracker",
    desc: "Smart habit tracker with streaks, monthly analytics and achievement badges",
  },
  {
    icon: "ellipse-outline",
    color: "#f97316",
    bg: "#ffedd5",
    title: "Digital Tasbih",
    desc: "Count your dhikr with preset and custom adhkar, set personal goals",
  },
  {
    icon: "calculator-outline",
    color: "#0ea5e9",
    bg: "#e0f2fe",
    title: "Zakat Calculator",
    desc: "Calculate Zakat on cash, gold and silver in multiple currencies",
  },
  {
    icon: "pie-chart-outline",
    color: "#ec4899",
    bg: "#fce7f3",
    title: "Mirathi (Inheritance)",
    desc: "Islamic inheritance calculator based on classical Fara'id rules",
  },
  {
    icon: "calendar-outline",
    color: "#d97706",
    bg: "#fef3c7",
    title: "Islamic Calendar",
    desc: "Hijri calendar with significant Islamic dates and events",
  },
];

export function OnboardingScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const themePref = useAppStore((s) => s.themePreference);
  const isDark = themePref === "system" ? scheme === "dark" : themePref === "dark";

  const handleGetStarted = () => navigation.navigate("Language");

  return (
    <View className="flex-1 bg-white dark:bg-slate-950">
      {/* ── Top bar ── */}
      <View
        style={{ paddingTop: insets.top + 8 }}
        className="flex-row items-center justify-between px-5 pb-3"
      >
        <Text className="text-[17px] font-bold text-green-700 dark:text-green-400">
          {t("common.appName")}
        </Text>
        <Pressable
          onPress={handleGetStarted}
          className="h-9 px-3 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 active:opacity-70"
          accessibilityRole="button"
        >
          <Text className="text-[12px] font-semibold text-slate-500 dark:text-slate-400">
            {t("onboarding.skip")}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
      >
        {/* ── Hero ── */}
        <View
          className="mx-5 rounded-3xl overflow-hidden items-center justify-center"
          style={{ height: 200, backgroundColor: isDark ? "#0f2d1a" : "#f0fdf4" }}
        >
          <Image source={LOGO} style={{ width: 160, height: 160 }} resizeMode="contain" />
        </View>

        <View className="px-5 pt-6">
          {/* Badge */}
          <View className="flex-row items-center self-center mb-4 gap-1.5 px-3 py-1 rounded-full bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800">
            <View className="h-2 w-2 rounded-full bg-green-500" />
            <Text className="text-[11px] font-bold text-green-700 dark:text-green-400">
              {t("onboarding.versionBadge")}
            </Text>
          </View>

          {/* Headline */}
          <Text className="text-[32px] font-bold text-slate-900 dark:text-slate-50 text-center leading-tight mb-3">
            {t("onboarding.headlinePart1")}{" "}
            <Text className="text-green-600 dark:text-green-400 italic">
              {t("onboarding.headlineItalic")}
            </Text>
            {"\n"}
            {t("onboarding.headlinePart2")}
          </Text>

          {/* Subtitle */}
          <Text className="text-[14px] text-slate-500 dark:text-slate-400 text-center leading-6 mb-8 px-2">
            {t("onboarding.subtitle")}
          </Text>

          {/* ── Feature grid ── */}
          <Text className="text-[11px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 text-center mb-4">
            Everything you need
          </Text>

          <View className="flex-row flex-wrap gap-3 mb-8">
            {FEATURES.map((f) => (
              <View
                key={f.title}
                className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-4"
                style={{
                  width: "47%",
                  shadowColor: "#000",
                  shadowOpacity: 0.04,
                  shadowRadius: 6,
                  elevation: 2,
                }}
              >
                {/* Icon */}
                <View
                  className="h-10 w-10 rounded-xl items-center justify-center mb-3"
                  style={{ backgroundColor: isDark ? f.color + "25" : f.bg }}
                >
                  <Ionicons name={f.icon} size={20} color={f.color} />
                </View>
                <Text className="text-[13px] font-bold text-slate-900 dark:text-slate-50 mb-1">
                  {f.title}
                </Text>
                <Text className="text-[11px] text-slate-400 dark:text-slate-500 leading-4">
                  {f.desc}
                </Text>
              </View>
            ))}
          </View>

          {/* ── CTA ── */}
          <Pressable
            onPress={handleGetStarted}
            className="rounded-2xl bg-green-700 py-4 items-center active:opacity-90 mb-3"
            style={{ shadowColor: "#15803d", shadowOpacity: 0.3, shadowRadius: 10, elevation: 4 }}
            accessibilityRole="button"
          >
            <Text className="text-white font-bold text-[16px]">
              {t("onboarding.getStarted")}
            </Text>
          </Pressable>

          {/* Terms */}
          <Text className="text-[11px] text-slate-400 dark:text-slate-500 text-center">
            {t("onboarding.termsPrefix")}{" "}
            <Text className="underline">{t("onboarding.termsLink")}</Text>.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
