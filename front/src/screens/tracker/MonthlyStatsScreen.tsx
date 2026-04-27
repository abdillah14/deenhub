import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen } from "../../components/Screen";
import { HeatmapCalendar } from "../../components/HeatmapCalendar";
import { usePrayerStore } from "../../store/prayerStore";
import { useAppStore } from "../../store/appStore";
import { lastNDays } from "../../utils/dateHelpers";

export function MonthlyStatsScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const themePref = useAppStore((s) => s.themePreference);
  const isDark = themePref === "system" ? scheme === "dark" : themePref === "dark";

  const getDailyCompletion = usePrayerStore((s) => s.getDailyCompletion);
  const getMonthlyStats = usePrayerStore((s) => s.getMonthlyStats);
  const getWeeklyStats = usePrayerStore((s) => s.getWeeklyStats);

  const thisMonth = new Date().toISOString().slice(0, 7);
  const stats = getMonthlyStats(thisMonth);
  const { longestStreak } = getWeeklyStats();

  const days30 = lastNDays(30).map((date) => ({ date, count: getDailyCompletion(date) }));

  return (
    <Screen>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-4 pt-4 pb-2">
          <Text className="text-[24px] font-bold text-green-700 dark:text-green-400">{t("tracker.monthlyTitle")}</Text>
          <Text className="text-[13px] text-slate-500 dark:text-slate-400 mt-0.5">
            {new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </Text>
        </View>

        {/* Heatmap */}
        <View
          className="mx-4 mb-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 px-4 py-4"
          style={{ shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 }}
        >
          <Text className="text-[12px] font-bold text-slate-700 dark:text-slate-300 mb-3">{t("tracker.last30")}</Text>
          <HeatmapCalendar days={days30} />
        </View>

        {/* Stats grid */}
        <View className="flex-row flex-wrap mx-4 gap-3 mb-4">
          <StatBox label={t("tracker.statPrayed")}    value={stats.prayed.toString()}          color="#15803d" isDark={isDark} />
          <StatBox label={t("tracker.statMissed")}    value={stats.missed.toString()}          color="#ef4444" isDark={isDark} />
          <StatBox label={t("tracker.statLate")}      value={stats.late.toString()}            color="#eab308" isDark={isDark} />
          <StatBox label={t("tracker.statCompletion")}value={`${stats.completionPct}%`}        color="#6366f1" isDark={isDark} />
          <StatBox label={t("tracker.statOnTime")}    value={`${stats.onTimePct}%`}            color="#22c55e" isDark={isDark} />
          <StatBox label={t("tracker.statPerfect")}   value={stats.perfectDays.toString()}     color="#f97316" isDark={isDark} />
          <StatBox label={t("tracker.statLongest")}   value={t("tracker.longestDays", { count: longestStreak })} color="#ec4899" isDark={isDark} />
          <StatBox label={t("tracker.statTracked")}   value={stats.daysTracked.toString()}     color="#8b5cf6" isDark={isDark} />
        </View>
      </ScrollView>
    </Screen>
  );
}

function StatBox({ label, value, color, isDark }: { label: string; value: string; color: string; isDark: boolean }) {
  return (
    <View
      className="flex-1 min-w-[45%] rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 px-4 py-4"
      style={{ shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 }}
    >
      <View className="h-8 w-8 rounded-full items-center justify-center mb-2" style={{ backgroundColor: color + "20" }}>
        <View className="h-3 w-3 rounded-full" style={{ backgroundColor: color }} />
      </View>
      <Text className="text-[20px] font-bold text-slate-900 dark:text-slate-50">{value}</Text>
      <Text className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">{label}</Text>
    </View>
  );
}
