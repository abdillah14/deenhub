import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useColorScheme,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { ADHKAR_PRESETS, GOAL_QUICK_PICKS } from "../data/adhkarPresets";
import { Screen } from "../components/Screen";
import { useTasbihStore } from "../store/tasbihStore";
import { useAppStore } from "../store/appStore";
import type { RootStackParamList } from "../navigation/RootNavigator";
import { useState } from "react";

type Nav = NativeStackNavigationProp<RootStackParamList>;

const RING = 220;
const BORDER = 10;

function ProgressRing({ pct, isDark }: { pct: number; isDark: boolean }) {
  const clamp = Math.min(100, Math.max(0, pct));
  const rightDeg = clamp >= 50 ? 180 : (clamp / 50) * 180;
  const leftDeg = clamp > 50 ? ((clamp - 50) / 50) * 180 : 0;
  const trackColor = isDark ? "#14532d" : "#dcfce7";
  const fillColor = "#15803d";

  return (
    <View style={{ width: RING, height: RING, position: "absolute" }}>
      <View style={{ position: "absolute", width: RING, height: RING, borderRadius: RING / 2, borderWidth: BORDER, borderColor: trackColor }} />
      <View style={{ position: "absolute", width: RING / 2, height: RING, left: RING / 2, overflow: "hidden" }}>
        <View style={{ width: RING, height: RING, borderRadius: RING / 2, borderWidth: BORDER, borderColor: "transparent", borderRightColor: fillColor, borderBottomColor: rightDeg > 90 ? fillColor : "transparent", transform: [{ rotate: `${rightDeg - 90}deg` }], position: "absolute", left: -RING / 2 }} />
      </View>
      {clamp > 50 && (
        <View style={{ position: "absolute", width: RING / 2, height: RING, left: 0, overflow: "hidden" }}>
          <View style={{ width: RING, height: RING, borderRadius: RING / 2, borderWidth: BORDER, borderColor: "transparent", borderLeftColor: fillColor, borderBottomColor: leftDeg > 90 ? fillColor : "transparent", transform: [{ rotate: `${-(leftDeg - 90)}deg` }], position: "absolute", left: 0 }} />
        </View>
      )}
    </View>
  );
}

// ─── Stats Bar ────────────────────────────────────────────────────────────────
function StatsBar({ isDark }: { isDark: boolean }) {
  const getTodayTotal = useTasbihStore((s) => s.getTodayTotal);
  const getCurrentStreak = useTasbihStore((s) => s.getCurrentStreak);
  const achievements = useTasbihStore((s) => s.achievements);
  const todayTotal = getTodayTotal();
  const streak = getCurrentStreak();
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  const card = isDark ? "#0f172a" : "#ffffff";
  const border = isDark ? "#1e293b" : "#e2e8f0";
  const label = isDark ? "#64748b" : "#94a3b8";
  const value = isDark ? "#f1f5f9" : "#1e293b";

  return (
    <View style={{ flexDirection: "row", marginHorizontal: 20, gap: 8, marginBottom: 4 }}>
      {[
        { icon: "today-outline" as const, val: String(todayTotal), lbl: "Today" },
        { icon: "flame-outline" as const, val: `${streak}d`, lbl: "Streak" },
        { icon: "trophy-outline" as const, val: String(unlockedCount), lbl: "Badges" },
      ].map((item) => (
        <View key={item.lbl} style={{ flex: 1, backgroundColor: card, borderRadius: 16, borderWidth: 1, borderColor: border, paddingVertical: 10, alignItems: "center", shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 }}>
          <Ionicons name={item.icon} size={16} color={isDark ? "#4ade80" : "#15803d"} />
          <Text style={{ fontSize: 17, fontWeight: "800", color: value, marginTop: 2 }}>{item.val}</Text>
          <Text style={{ fontSize: 10, color: label, fontWeight: "600", letterSpacing: 0.5 }}>{item.lbl}</Text>
        </View>
      ))}
    </View>
  );
}

// ─── Weekly Heatmap ───────────────────────────────────────────────────────────
function WeeklyHeatmap({ isDark }: { isDark: boolean }) {
  const getWeeklyActivity = useTasbihStore((s) => s.getWeeklyActivity);
  const days = getWeeklyActivity();
  const maxCount = Math.max(...days.map((d) => d.count), 1);
  const dayLabels = ["S", "M", "T", "W", "T", "F", "S"];
  const today = new Date().toISOString().slice(0, 10);

  return (
    <View style={{ marginHorizontal: 20, marginTop: 12 }}>
      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 2, color: isDark ? "#475569" : "#94a3b8", textAlign: "center", marginBottom: 8, textTransform: "uppercase" }}>
        This Week
      </Text>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        {days.map((d, i) => {
          const intensity = d.count > 0 ? Math.max(0.2, d.count / maxCount) : 0;
          const isToday = d.date === today;
          const bg = d.count > 0
            ? `rgba(21, 128, 61, ${intensity})`
            : isDark ? "#1e293b" : "#f1f5f9";
          return (
            <View key={d.date} style={{ alignItems: "center", flex: 1 }}>
              <View style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: bg, alignItems: "center", justifyContent: "center", borderWidth: isToday ? 2 : 0, borderColor: "#15803d" }}>
                {d.count > 0 && (
                  <Text style={{ fontSize: 9, fontWeight: "700", color: "#ffffff" }}>{d.count > 999 ? "1k+" : String(d.count)}</Text>
                )}
              </View>
              <Text style={{ fontSize: 9, color: isDark ? "#475569" : "#94a3b8", marginTop: 3, fontWeight: isToday ? "700" : "400" }}>
                {dayLabels[new Date(d.date + "T12:00:00").getDay()]}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

// ─── Achievements Panel ───────────────────────────────────────────────────────
function AchievementsPanel({ isDark, onClose }: { isDark: boolean; onClose: () => void }) {
  const achievements = useTasbihStore((s) => s.achievements);
  const unlocked = achievements.filter((a) => a.unlocked);
  const locked = achievements.filter((a) => !a.unlocked);
  const card = isDark ? "#0f172a" : "#ffffff";
  const border = isDark ? "#1e293b" : "#e2e8f0";

  return (
    <Modal visible animationType="slide" transparent>
      <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" }}>
        <View style={{ backgroundColor: isDark ? "#020617" : "#f8fafc", borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 20, paddingBottom: 40, maxHeight: "80%" }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 24, marginBottom: 16 }}>
            <Text style={{ fontSize: 20, fontWeight: "800", color: isDark ? "#f1f5f9" : "#1e293b" }}>Achievements</Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={24} color={isDark ? "#64748b" : "#94a3b8"} />
            </Pressable>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
            {unlocked.length > 0 && (
              <>
                <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 2, color: "#15803d", textTransform: "uppercase", marginBottom: 4 }}>Unlocked ({unlocked.length})</Text>
                {unlocked.map((a) => (
                  <View key={a.id} style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: card, borderRadius: 16, borderWidth: 1, borderColor: "#15803d33", padding: 14 }}>
                    <Text style={{ fontSize: 28 }}>{a.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 15, fontWeight: "700", color: isDark ? "#f1f5f9" : "#1e293b" }}>{a.title}</Text>
                      <Text style={{ fontSize: 12, color: isDark ? "#64748b" : "#6b7280", marginTop: 1 }}>{a.description}</Text>
                    </View>
                    <Ionicons name="checkmark-circle" size={20} color="#15803d" />
                  </View>
                ))}
              </>
            )}
            {locked.length > 0 && (
              <>
                <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 2, color: isDark ? "#475569" : "#94a3b8", textTransform: "uppercase", marginTop: 8, marginBottom: 4 }}>Locked ({locked.length})</Text>
                {locked.map((a) => (
                  <View key={a.id} style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: card, borderRadius: 16, borderWidth: 1, borderColor: border, padding: 14, opacity: 0.6 }}>
                    <Text style={{ fontSize: 28, opacity: 0.3 }}>{a.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 15, fontWeight: "700", color: isDark ? "#94a3b8" : "#64748b" }}>{a.title}</Text>
                      <Text style={{ fontSize: 12, color: isDark ? "#475569" : "#9ca3af", marginTop: 1 }}>{a.description}</Text>
                    </View>
                    <Ionicons name="lock-closed-outline" size={18} color={isDark ? "#475569" : "#94a3b8"} />
                  </View>
                ))}
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export function TasbihScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const scheme = useColorScheme();
  const themePref = useAppStore((s) => s.themePreference);
  const isDark = themePref === "system" ? scheme === "dark" : themePref === "dark";

  const hydrated = useTasbihStore((s) => s.hydrated);
  const hydrate = useTasbihStore((s) => s.hydrate);
  const selectedId = useTasbihStore((s) => s.selectedId);
  const setSelectedId = useTasbihStore((s) => s.setSelectedId);
  const goals = useTasbihStore((s) => s.goals);
  const custom = useTasbihStore((s) => s.custom);
  const currentSession = useTasbihStore((s) => s.currentSession);
  const vibrationEnabled = useTasbihStore((s) => s.vibrationEnabled);
  const mode = useTasbihStore((s) => s.mode);
  const setMode = useTasbihStore((s) => s.setMode);
  const increment = useTasbihStore((s) => s.increment);
  const resetSession = useTasbihStore((s) => s.resetSession);
  const setGoal = useTasbihStore((s) => s.setGoal);
  const addCustom = useTasbihStore((s) => s.addCustom);
  const toggleVibration = useTasbihStore((s) => s.toggleVibration);
  const startSession = useTasbihStore((s) => s.startSession);

  const [goalModal, setGoalModal] = useState(false);
  const [customModal, setCustomModal] = useState(false);
  const [achievementsModal, setAchievementsModal] = useState(false);
  const [goalInput, setGoalInput] = useState("");
  const [customInput, setCustomInput] = useState("");

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const prevCount = useRef(-1);

  useEffect(() => { void hydrate(); }, [hydrate]);
  useEffect(() => { if (hydrated) startSession(); }, [hydrated, startSession, selectedId]);

  const count = currentSession?.dhikrId === selectedId ? currentSession.currentCount : 0;
  const goal = Math.max(1, goals[selectedId] ?? 33);
  const pct = Math.round(Math.min(1, count / goal) * 100);
  const reached = count >= goal;

  const preset = ADHKAR_PRESETS.find((p) => p.id === selectedId);
  const customItem = custom.find((c) => c.id === selectedId);
  const displayName = preset ? t(`tasbih.presets.${preset.id}.short`) : customItem?.label ?? "";
  const hintLine = preset ? t(`tasbih.presets.${preset.id}.hint`) : null;

  const pulseAnim = useCallback(() => {
    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 0.93, useNativeDriver: true, speed: 60, bounciness: 0 }),
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 18, bounciness: 10 }),
    ]).start();
  }, [scaleAnim]);

  const onTap = useCallback(() => {
    increment();
    pulseAnim();
    if (vibrationEnabled) {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    }
  }, [increment, pulseAnim, vibrationEnabled]);

  useEffect(() => {
    if (prevCount.current === -1) { prevCount.current = count; return; }
    if (count >= goal && goal > 0 && prevCount.current < goal && vibrationEnabled) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    }
    prevCount.current = count;
  }, [count, goal, vibrationEnabled]);

  const onReset = useCallback(() => {
    Alert.alert(t("tasbih.reset"), t("tasbih.resetConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      { text: t("tasbih.reset"), style: "destructive", onPress: () => resetSession() },
    ]);
  }, [t, resetSession]);

  const applyGoal = useCallback(() => {
    const n = parseInt(goalInput.replace(/\D/g, ""), 10);
    if (Number.isFinite(n) && n > 0) setGoal(selectedId, n);
    setGoalModal(false);
    setGoalInput("");
  }, [goalInput, selectedId, setGoal]);

  const saveCustom = useCallback(() => {
    if (custom.length >= 8) { Alert.alert(t("common.error"), t("tasbih.customLimit")); return; }
    addCustom(customInput);
    setCustomInput("");
    setCustomModal(false);
  }, [addCustom, customInput, custom.length, t]);

  if (!hydrated) {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#15803d" />
        </View>
      </Screen>
    );
  }

  const chipItems = [
    ...ADHKAR_PRESETS.map((p) => ({ id: p.id, label: t(`tasbih.presets.${p.id}.short`) })),
    ...custom.map((c) => ({ id: c.id, label: c.label })),
  ];

  const MODES: { key: typeof mode; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { key: "quick",  label: "Quick",  icon: "flash-outline" },
    { key: "guided", label: "Guided", icon: "book-outline" },
  ];

  return (
    <Screen showHeader>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header row */}
        <View className="flex-row items-center justify-between px-5 pt-3 pb-4">
          <View>
            <Text className="text-[24px] font-bold text-green-700 dark:text-green-400">
              {t("tasbih.title")}
            </Text>
            <Text className="text-[12px] text-slate-400 dark:text-slate-500 mt-0.5">
              {t("tasbih.subtitle")}
            </Text>
          </View>
          <View className="flex-row gap-2">
            <Pressable
              onPress={toggleVibration}
              className="w-9 h-9 rounded-xl items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
              hitSlop={6}
            >
              <Ionicons name={vibrationEnabled ? "phone-portrait-outline" : "phone-portrait-outline"} size={16} color={vibrationEnabled ? "#15803d" : (isDark ? "#475569" : "#94a3b8")} />
            </Pressable>
            <Pressable
              onPress={() => setAchievementsModal(true)}
              className="w-9 h-9 rounded-xl items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
              hitSlop={6}
            >
              <Ionicons name="trophy-outline" size={16} color={isDark ? "#94a3b8" : "#64748b"} />
            </Pressable>
          </View>
        </View>

        {/* Stats bar */}
        <StatsBar isDark={isDark} />

        {/* Mode selector */}
        <View className="flex-row mx-5 mt-4 gap-2">
          {MODES.map((m) => {
            const active = mode === m.key;
            return (
              <Pressable
                key={m.key}
                onPress={() => setMode(m.key)}
                className={`flex-1 flex-row items-center justify-center gap-1.5 py-2.5 rounded-2xl border ${active ? "bg-green-700 border-green-700" : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"}`}
              >
                <Ionicons name={m.icon} size={14} color={active ? "#ffffff" : isDark ? "#94a3b8" : "#64748b"} />
                <Text className={`text-[13px] font-semibold ${active ? "text-white" : "text-slate-600 dark:text-slate-300"}`}>{m.label}</Text>
              </Pressable>
            );
          })}
          <Pressable
            onPress={() => navigation.navigate("FocusMode")}
            className="flex-1 flex-row items-center justify-center gap-1.5 py-2.5 rounded-2xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"
          >
            <Ionicons name="expand-outline" size={14} color={isDark ? "#94a3b8" : "#64748b"} />
            <Text className="text-[13px] font-semibold text-slate-600 dark:text-slate-300">Focus</Text>
          </Pressable>
        </View>

        {/* Guided mode: dhikr info card */}
        {mode === "guided" && preset && (
          <View
            className="mx-5 mt-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-5 py-4"
            style={{ shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 }}
          >
            <Text className="text-[28px] text-slate-800 dark:text-slate-100 text-center mb-1" style={{ lineHeight: 44 }}>
              {preset.arabic}
            </Text>
            <Text className="text-[13px] text-green-700 dark:text-green-400 text-center font-medium italic">
              {preset.transliteration}
            </Text>
            <Text className="text-[12px] text-slate-500 dark:text-slate-400 text-center mt-1">
              {preset.translation}
            </Text>
          </View>
        )}

        {/* Counter ring */}
        <Pressable
          onPress={onTap}
          className="self-center active:opacity-90 mt-5"
          style={{ width: RING, height: RING, alignItems: "center", justifyContent: "center" }}
          accessibilityRole="button"
          accessibilityLabel={`${t("tasbih.tap")} ${t("tasbih.count")}`}
        >
          <ProgressRing pct={pct} isDark={isDark} />
          <Animated.View
            className="rounded-full bg-white dark:bg-slate-900 items-center justify-center"
            style={{
              width: RING - BORDER * 3.5,
              height: RING - BORDER * 3.5,
              shadowColor: "#000",
              shadowOpacity: 0.06,
              shadowRadius: 12,
              elevation: 4,
              transform: [{ scale: scaleAnim }],
            }}
          >
            <Text className="text-[42px] font-bold text-green-700 dark:text-green-400 tabular-nums leading-none">
              {count}
            </Text>
            <Text className="text-[13px] text-slate-400 dark:text-slate-500 mt-1">
              / {goal}
            </Text>
            <Text className="text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-300 dark:text-slate-600 mt-1.5">
              {pct}% · tap to count
            </Text>
          </Animated.View>
        </Pressable>

        {/* Goal reached banner */}
        {reached && (
          <View className="mx-5 mt-4 rounded-2xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 px-4 py-3 flex-row items-center gap-2">
            <Ionicons name="checkmark-circle" size={20} color="#15803d" />
            <Text className="flex-1 text-sm text-green-800 dark:text-green-300 font-medium">
              {t("tasbih.goalComplete")}
            </Text>
          </View>
        )}

        {/* Action buttons */}
        <View className="flex-row mx-5 mt-4 gap-3">
          <Pressable
            onPress={onReset}
            className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 py-3.5 active:opacity-75"
            style={{ shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 }}
          >
            <Ionicons name="refresh-outline" size={16} color={isDark ? "#94a3b8" : "#64748b"} />
            <Text className="text-slate-700 dark:text-slate-200 font-semibold text-[14px]">{t("tasbih.reset")}</Text>
          </Pressable>
          <Pressable
            onPress={() => { setGoalInput(String(goal)); setGoalModal(true); }}
            className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 py-3.5 active:opacity-75"
            style={{ shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 }}
          >
            <Ionicons name="flag-outline" size={16} color={isDark ? "#94a3b8" : "#64748b"} />
            <Text className="text-slate-700 dark:text-slate-200 font-semibold text-[14px]">Set Goal</Text>
          </Pressable>
        </View>

        {/* Quick goal picks */}
        <View className="mx-5 mt-4">
          <Text className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-400 dark:text-slate-500 text-center mb-2">
            Quick Targets
          </Text>
          <View
            className="flex-row rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
            style={{ shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 }}
          >
            {GOAL_QUICK_PICKS.map((g, i) => {
              const active = goal === g;
              return (
                <Pressable
                  key={g}
                  onPress={() => setGoal(selectedId, g)}
                  className={`flex-1 py-3 items-center justify-center ${active ? "bg-green-700" : ""} ${i > 0 ? "border-l border-slate-200 dark:border-slate-700" : ""}`}
                >
                  <Text className={`font-bold text-[14px] ${active ? "text-white" : "text-slate-600 dark:text-slate-300"}`}>{g}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Dhikr selector */}
        <View className="mt-5">
          <Text className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-400 dark:text-slate-500 text-center mb-3">
            {t("tasbih.chooseDhikr")}
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
          >
            {chipItems.map((item) => {
              const active = item.id === selectedId;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setSelectedId(item.id)}
                  className={`px-4 py-2.5 rounded-2xl border ${active ? "bg-green-700 border-green-700" : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"}`}
                >
                  <Text numberOfLines={1} className={`text-sm font-semibold ${active ? "text-white" : "text-slate-700 dark:text-slate-200"}`}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
            <Pressable
              onPress={() => setCustomModal(true)}
              className="px-3 py-2.5 rounded-2xl border border-dashed border-slate-300 dark:border-slate-600 items-center justify-center"
            >
              <Ionicons name="add" size={18} color={isDark ? "#94a3b8" : "#64748b"} />
            </Pressable>
          </ScrollView>
        </View>

        {/* Weekly heatmap */}
        <WeeklyHeatmap isDark={isDark} />
      </ScrollView>

      {/* Goal modal */}
      <Modal visible={goalModal} animationType="fade" transparent>
        <Pressable className="flex-1 bg-black/50 justify-center px-6" onPress={() => setGoalModal(false)}>
          <Pressable
            className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-6"
            onPress={(e) => e.stopPropagation()}
          >
            <Text className="text-lg font-bold text-primary dark:text-slate-100 mb-4">{t("tasbih.goalModalTitle")}</Text>
            <View className="flex-row flex-wrap gap-2 mb-4">
              {GOAL_QUICK_PICKS.map((g) => (
                <Pressable
                  key={g}
                  onPress={() => { setGoal(selectedId, g); setGoalModal(false); }}
                  className={`px-5 py-2.5 rounded-xl border ${goal === g ? "bg-green-700 border-green-700" : "border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800"}`}
                >
                  <Text className={`font-semibold ${goal === g ? "text-white" : "text-slate-800 dark:text-slate-200"}`}>{g}</Text>
                </Pressable>
              ))}
            </View>
            <Text className="text-xs text-slate-500 dark:text-slate-400 mb-2">{t("tasbih.goalCustomHint")}</Text>
            <TextInput
              value={goalInput}
              onChangeText={setGoalInput}
              keyboardType="number-pad"
              placeholder="100"
              placeholderTextColor="#94a3b8"
              className="rounded-2xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-lg text-slate-900 dark:text-slate-100 mb-4"
            />
            <Pressable onPress={applyGoal} className="rounded-2xl bg-green-700 py-3.5 items-center">
              <Text className="text-white font-semibold">{t("tasbih.goalApply")}</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Custom dhikr modal */}
      <Modal visible={customModal} animationType="slide" transparent>
        <Pressable className="flex-1 bg-black/40 justify-end" onPress={() => setCustomModal(false)}>
          <Pressable
            className="rounded-t-3xl bg-white dark:bg-slate-900 px-6 pt-6 pb-10 border-t border-slate-200 dark:border-slate-800"
            onPress={(e) => e.stopPropagation()}
          >
            <Text className="text-xl font-bold text-primary dark:text-slate-100 mb-1">{t("tasbih.addCustomTitle")}</Text>
            <Text className="text-sm text-slate-500 dark:text-slate-400 mb-4">{t("tasbih.customLimit")}</Text>
            <TextInput
              value={customInput}
              onChangeText={setCustomInput}
              placeholder={t("tasbih.customPlaceholder")}
              placeholderTextColor="#94a3b8"
              className="rounded-2xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-base text-slate-900 dark:text-slate-100 mb-6"
            />
            <Pressable
              onPress={saveCustom}
              disabled={!customInput.trim()}
              className={`rounded-2xl py-3.5 items-center ${customInput.trim() ? "bg-green-700" : "bg-slate-300 dark:bg-slate-700"}`}
            >
              <Text className="text-white font-semibold">{t("common.save")}</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Achievements modal */}
      {achievementsModal && (
        <AchievementsPanel isDark={isDark} onClose={() => setAchievementsModal(false)} />
      )}
    </Screen>
  );
}
