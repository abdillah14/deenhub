import { useTranslation } from "react-i18next";
import { ScrollView, Text, View, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen } from "../../components/Screen";
import { AchievementBadge } from "../../components/AchievementBadge";
import { usePrayerStore } from "../../store/prayerStore";
import { useAppStore } from "../../store/appStore";

export function AchievementsScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const themePref = useAppStore((s) => s.themePreference);
  const isDark = themePref === "system" ? scheme === "dark" : themePref === "dark";

  const achievements = usePrayerStore((s) => s.achievements);
  const unlocked = achievements.filter((a) => a.unlocked);
  const locked = achievements.filter((a) => !a.unlocked);

  return (
    <Screen>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-4 pt-4 pb-2">
          <Text className="text-[24px] font-bold text-green-700 dark:text-green-400">{t("tracker.achievementsTitle")}</Text>
          <Text className="text-[13px] text-slate-500 dark:text-slate-400 mt-0.5">
            {t("tracker.achievementsSubtitle", { unlocked: unlocked.length, total: achievements.length })}
          </Text>
        </View>

        {/* Progress bar */}
        <View className="mx-4 mb-5">
          <View className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <View
              className="h-full bg-green-600"
              style={{ width: `${(unlocked.length / achievements.length) * 100}%` }}
            />
          </View>
        </View>

        {/* Unlocked */}
        {unlocked.length > 0 && (
          <View className="px-4 mb-4">
            <Text className="text-[12px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3">
              {t("tracker.unlocked")}
            </Text>
            <View className="flex-row flex-wrap gap-3">
              {unlocked.map((a) => (
                <View key={a.id} className="w-[48%]">
                  <AchievementBadge achievement={a} />
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Locked */}
        {locked.length > 0 && (
          <View className="px-4">
            <Text className="text-[12px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3">
              {t("tracker.locked")}
            </Text>
            <View className="flex-row flex-wrap gap-3">
              {locked.map((a) => (
                <View key={a.id} className="w-[48%]">
                  <AchievementBadge achievement={a} />
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}
