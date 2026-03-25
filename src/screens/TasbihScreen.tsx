import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

import { ADHKAR_PRESETS, GOAL_QUICK_PICKS } from "../data/adhkarPresets";
import { Screen } from "../components/Screen";
import { useTasbihStore } from "../store/tasbihStore";

function findArabic(id: string): string | undefined {
  return ADHKAR_PRESETS.find((p) => p.id === id)?.arabic;
}

export function TasbihScreen() {
  const { t } = useTranslation();
  const hydrated = useTasbihStore((s) => s.hydrated);
  const hydrate = useTasbihStore((s) => s.hydrate);
  const selectedId = useTasbihStore((s) => s.selectedId);
  const setSelectedId = useTasbihStore((s) => s.setSelectedId);
  const counts = useTasbihStore((s) => s.counts);
  const goals = useTasbihStore((s) => s.goals);
  const custom = useTasbihStore((s) => s.custom);
  const increment = useTasbihStore((s) => s.increment);
  const resetCurrent = useTasbihStore((s) => s.resetCurrent);
  const setGoal = useTasbihStore((s) => s.setGoal);
  const addCustom = useTasbihStore((s) => s.addCustom);
  const removeCustom = useTasbihStore((s) => s.removeCustom);

  const [goalModal, setGoalModal] = useState(false);
  const [customModal, setCustomModal] = useState(false);
  const [goalInput, setGoalInput] = useState("");
  const [customInput, setCustomInput] = useState("");
  const prevCount = useRef(-1);
  const prevId = useRef(selectedId);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const count = counts[selectedId] ?? 0;
  const goal = Math.max(1, goals[selectedId] ?? 33);

  const pct = Math.round(Math.min(1, count / goal) * 100);
  const reached = count >= goal && goal > 0;

  useEffect(() => {
    if (prevCount.current === -1) {
      prevCount.current = count;
      prevId.current = selectedId;
      return;
    }
    if (prevId.current !== selectedId) {
      prevId.current = selectedId;
      prevCount.current = counts[selectedId] ?? 0;
      return;
    }
    if (count >= goal && goal > 0 && prevCount.current < goal) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    }
    prevCount.current = count;
  }, [count, goal, selectedId, counts]);

  const chipItems = useMemo(() => {
    const presets = ADHKAR_PRESETS.map((p) => ({
      id: p.id,
      label: t(`tasbih.presets.${p.id}.short`),
    }));
    const customs = custom.map((c) => ({ id: c.id, label: c.label }));
    return [...presets, ...customs];
  }, [t, custom]);

  const arabicLine = findArabic(selectedId);
  const hintLine = ADHKAR_PRESETS.some((p) => p.id === selectedId)
    ? t(`tasbih.presets.${selectedId}.hint`)
    : null;
  const displayTitle = arabicLine ?? custom.find((c) => c.id === selectedId)?.label ?? "";

  const onTap = useCallback(() => {
    increment();
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
  }, [increment]);

  const onReset = useCallback(() => {
    Alert.alert(t("tasbih.reset"), t("tasbih.resetConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      { text: t("tasbih.reset"), style: "destructive", onPress: () => resetCurrent() },
    ]);
  }, [t, resetCurrent]);

  const applyGoal = useCallback(() => {
    const n = parseInt(goalInput.replace(/\D/g, ""), 10);
    if (Number.isFinite(n) && n > 0) setGoal(selectedId, n);
    setGoalModal(false);
    setGoalInput("");
  }, [goalInput, selectedId, setGoal]);

  const openGoalModal = useCallback(() => {
    setGoalInput(String(goal));
    setGoalModal(true);
  }, [goal]);

  const saveCustom = useCallback(() => {
    if (custom.length >= 8) {
      Alert.alert(t("common.error"), t("tasbih.customLimit"));
      return;
    }
    addCustom(customInput);
    setCustomInput("");
    setCustomModal(false);
  }, [addCustom, customInput, custom.length, t]);

  const onRemoveCustom = useCallback(() => {
    if (!selectedId.startsWith("custom_")) return;
    Alert.alert(t("tasbih.removeCustom"), t("tasbih.removeCustomConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      { text: t("tasbih.removeCustom"), style: "destructive", onPress: () => removeCustom(selectedId) },
    ]);
  }, [t, removeCustom, selectedId]);

  if (!hydrated) {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#1e3a5f" />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        <View className="px-5 pt-4 pb-2 flex-row items-start justify-between">
          <View className="flex-1 pr-3">
            <Text className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t("tasbih.title")}
            </Text>
            <Text className="text-2xl font-bold text-primary dark:text-slate-100 mt-0.5">{t("tasbih.chooseDhikr")}</Text>
            <Text className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-5">{t("tasbih.subtitle")}</Text>
          </View>
          <View className="flex-row gap-2">
            <Pressable
              onPress={() => (custom.length >= 8 ? Alert.alert(t("common.error"), t("tasbih.customLimit")) : setCustomModal(true))}
              className={`h-11 w-11 rounded-2xl items-center justify-center border ${
                custom.length >= 8
                  ? "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 opacity-50"
                  : "bg-primary/10 dark:bg-primary/20 border-primary/25"
              }`}
              accessibilityLabel={t("tasbih.addCustom")}
            >
              <Ionicons name="add" size={24} color={custom.length >= 8 ? "#94a3b8" : "#1e3a5f"} />
            </Pressable>
            {selectedId.startsWith("custom_") && (
              <Pressable
                onPress={onRemoveCustom}
                className="h-11 w-11 rounded-2xl bg-red-500/10 items-center justify-center border border-red-500/25"
                accessibilityLabel={t("tasbih.removeCustom")}
              >
                <Ionicons name="trash-outline" size={20} color="#b91c1c" />
              </Pressable>
            )}
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 10, gap: 8, flexGrow: 0 }}
        >
          {chipItems.map((item) => {
            const active = item.id === selectedId;
            return (
              <Pressable
                key={item.id}
                onPress={() => setSelectedId(item.id)}
                className={`px-4 py-2.5 rounded-2xl border ${
                  active
                    ? "bg-primary border-primary"
                    : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                }`}
              >
                <Text
                  numberOfLines={1}
                  className={`text-sm font-semibold max-w-[140px] ${active ? "text-white" : "text-slate-800 dark:text-slate-200"}`}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View className="mx-5 mt-4 rounded-3xl border border-accent/35 dark:border-accent/25 bg-white dark:bg-slate-900 overflow-hidden shadow-sm shadow-primary/10">
          <View className="bg-primary/5 dark:bg-primary/15 px-5 pt-6 pb-5 border-b border-slate-100 dark:border-slate-800">
            {arabicLine ? (
              <Text
                className="text-center text-3xl leading-[44px] text-primary dark:text-slate-100"
                style={{ writingDirection: "rtl" }}
              >
                {arabicLine}
              </Text>
            ) : (
              <Text className="text-center text-2xl font-semibold text-primary dark:text-slate-100">{displayTitle}</Text>
            )}
            {hintLine && (
              <Text className="text-center text-sm text-slate-500 dark:text-slate-400 mt-3 leading-5">{hintLine}</Text>
            )}
          </View>

          <View className="px-5 py-5">
            <View className="flex-row justify-between items-baseline mb-2">
              <Text className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {t("tasbih.progress")}
              </Text>
              <Text className="text-sm font-semibold text-primary dark:text-slate-200">
                {count} / {goal}
              </Text>
            </View>
            <View className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden mb-4">
              <View
                className="h-full rounded-full bg-accent"
                style={{ width: `${Math.min(100, pct)}%` }}
              />
            </View>

            {reached && (
              <View className="rounded-2xl bg-accent/15 border border-accent/40 px-3 py-2.5 mb-4 flex-row items-center gap-2">
                <Ionicons name="checkmark-circle" size={20} color="#c9a227" />
                <Text className="flex-1 text-sm text-slate-700 dark:text-slate-200 leading-5">{t("tasbih.goalComplete")}</Text>
              </View>
            )}

            <Pressable
              onPress={onTap}
              className="self-center h-52 w-52 rounded-full bg-primary dark:bg-primary-dark items-center justify-center border-4 border-accent/50 shadow-xl shadow-primary/30 active:opacity-95 mb-5"
            >
              <Text className="text-5xl font-bold text-white tabular-nums">{count}</Text>
              <Text className="text-white/85 text-sm font-medium mt-2">{t("tasbih.tap")}</Text>
            </Pressable>

            <View className="flex-row gap-3">
              <Pressable
                onPress={onReset}
                className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-slate-200 dark:border-slate-600 py-3.5 bg-slate-50 dark:bg-slate-800/80"
              >
                <Ionicons name="refresh-outline" size={20} color="#64748b" />
                <Text className="text-slate-700 dark:text-slate-200 font-semibold">{t("tasbih.reset")}</Text>
              </Pressable>
              <Pressable
                onPress={openGoalModal}
                className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl bg-accent/20 border border-accent/40 py-3.5"
              >
                <Ionicons name="flag-outline" size={20} color="#1e3a5f" />
                <Text className="text-primary dark:text-slate-100 font-semibold">{t("tasbih.setGoal")}</Text>
              </Pressable>
            </View>
          </View>
        </View>

        <Text className="text-center text-xs text-slate-400 dark:text-slate-500 px-8 mt-4">{t("tasbih.customLimit")}</Text>
      </ScrollView>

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
                  onPress={() => {
                    setGoal(selectedId, g);
                    setGoalModal(false);
                  }}
                  className={`px-4 py-2.5 rounded-xl border ${
                    goal === g ? "bg-primary border-primary" : "border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800"
                  }`}
                >
                  <Text className={`font-semibold ${goal === g ? "text-white" : "text-slate-800 dark:text-slate-200"}`}>
                    {g}
                  </Text>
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
            <Pressable onPress={applyGoal} className="rounded-2xl bg-primary py-3.5 items-center">
              <Text className="text-white font-semibold">{t("tasbih.goalApply")}</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal visible={customModal} animationType="slide" transparent>
        <Pressable className="flex-1 bg-black/40 justify-end" onPress={() => setCustomModal(false)}>
          <Pressable
            className="rounded-t-3xl bg-white dark:bg-slate-900 px-6 pt-6 pb-10 border-t border-slate-200 dark:border-slate-800"
            onPress={(e) => e.stopPropagation()}
          >
            <Text className="text-xl font-bold text-primary dark:text-slate-100 mb-1">{t("tasbih.addCustomTitle")}</Text>
            <Text className="text-sm text-slate-500 dark:text-slate-400 mb-4">{t("tasbih.customLimit")}</Text>
            <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{t("tasbih.customLabel")}</Text>
            <TextInput
              value={customInput}
              onChangeText={setCustomInput}
              placeholder={t("tasbih.customPlaceholder")}
              placeholderTextColor="#94a3b8"
              className="rounded-2xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-base text-slate-900 dark:text-slate-100 mb-6"
            />
            <Pressable
              onPress={() => {
                saveCustom();
              }}
              disabled={!customInput.trim()}
              className={`rounded-2xl py-3.5 items-center ${customInput.trim() ? "bg-primary" : "bg-slate-300 dark:bg-slate-700"}`}
            >
              <Text className="text-white font-semibold">{t("common.save")}</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </Screen>
  );
}
