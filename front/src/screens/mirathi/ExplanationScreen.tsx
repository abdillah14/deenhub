import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View, Pressable, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen } from "../../components/Screen";
import { useMirathiStore } from "../../store/mirathiStore";
import { useAppStore } from "../../store/appStore";

const MADHAB_LABELS: Record<string, string> = {
  hanafi: "Hanafi", maliki: "Maliki", shafii: "Shafi'i", hanbali: "Hanbali",
};

const MADHAB_DESC: Record<string, string> = {
  hanafi:
    "Imam Abu Hanifa (d. 767 CE). Radd applies to all fixed-share heirs except the spouse. Grandfather does not block full siblings.",
  maliki:
    "Imam Malik ibn Anas (d. 795 CE). No Radd — surplus goes to Bayt al-Mal. Grandfather blocks full siblings.",
  shafii:
    "Imam al-Shafi'i (d. 820 CE). No Radd — surplus goes to Bayt al-Mal. Grandfather blocks full siblings.",
  hanbali:
    "Imam Ahmad ibn Hanbal (d. 855 CE). Radd applies to all fixed-share heirs including the spouse. Grandfather blocks full siblings.",
};

const STEP_COLORS = ["#1e3a5f", "#c9a227", "#15803d", "#7c3aed", "#dc2626", "#0891b2", "#d97706"];

interface ExplanationScreenProps {
  onBack: () => void;
}

export function ExplanationScreen({ onBack }: ExplanationScreenProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const themePref = useAppStore((s) => s.themePreference);
  const isDark = themePref === "system" ? scheme === "dark" : themePref === "dark";

  const result = useMirathiStore((s) => s.result);
  const sons = useMirathiStore((s) => s.sons);
  const daughters = useMirathiStore((s) => s.daughters);
  const hasFather = useMirathiStore((s) => s.hasFather);
  const siblings = useMirathiStore((s) => s.siblings);

  if (!result || !result.valid) return null;

  const hasChildren = sons > 0 || daughters > 0;
  const siblingsBlocked = hasChildren || hasFather;

  // Pipeline steps — labels from translations
  const pipelineSteps = [
    {
      num: 1,
      title: t("mirath.whoIsDeceased"),
      icon: "people-outline" as const,
      color: "#1e3a5f",
      rule: `${t("mirath.hasChildren")} = ${t("mirath.sons")} > 0 OR ${t("mirath.daughters")} > 0`,
    },
    {
      num: 2,
      title: t("mirath.spouse"),
      icon: "heart-outline" as const,
      color: "#c9a227",
      rule: `${t("mirath.deceasedMale")}: wife/wives → 1/8 (children) or 1/4 (no children).\n${t("mirath.deceasedFemale")}: husband → 1/4 (children) or 1/2 (no children).`,
    },
    {
      num: 3,
      title: `${t("mirath.children")} (Asaba)`,
      icon: "git-branch-outline" as const,
      color: "#15803d",
      rule: `${t("mirath.sonsHint")} · ${t("mirath.daughtersHint")}`,
    },
    {
      num: 4,
      title: t("mirath.blockingRules"),
      icon: "ban-outline" as const,
      color: "#dc2626",
      rule: `${t("mirath.siblings")}: ${t("mirath.siblingsHint")}`,
    },
    {
      num: 5,
      title: `${t("mirath.parents")} / ${t("mirath.siblings")}`,
      icon: "swap-horizontal-outline" as const,
      color: "#7c3aed",
      rule: `${t("mirath.fatherAlive")} → ${t("mirath.residuaryFull")}.\n${t("mirath.residuaryNoChildrenFather")}.`,
    },
  ];

  return (
    <Screen edges={["left", "right"]} showHeader headerTitle={t("mirath.explanationTitle")}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5 pt-3">

          {/* ── Back + subtitle ── */}
          <View className="flex-row items-center gap-3 mb-4">
            <Pressable
              onPress={onBack}
              className="h-8 w-8 rounded-full border border-slate-200 dark:border-slate-700 items-center justify-center active:opacity-70"
            >
              <Ionicons name="arrow-back" size={16} color={isDark ? "#e2e8f0" : "#1e3a5f"} />
            </Pressable>
            <Text className="text-[12px] text-slate-500 dark:text-slate-400">
              {MADHAB_LABELS[result.madhab]} · {t("mirath.stepByStep")}
            </Text>
          </View>

          {/* ── Madhhab card ── */}
          <View className="rounded-2xl bg-primary/5 dark:bg-primary/10 border border-primary/20 px-4 py-4 mb-4">
            <View className="flex-row items-center gap-2 mb-1.5">
              <Ionicons name="school-outline" size={16} color="#1e3a5f" />
              <Text className="text-[13px] font-bold text-primary dark:text-blue-300">
                {t("mirath.madhabLabel", { name: MADHAB_LABELS[result.madhab] })}
              </Text>
            </View>
            <Text className="text-[12px] text-slate-600 dark:text-slate-400 leading-5">
              {MADHAB_DESC[result.madhab]}
            </Text>
          </View>

          {/* ── Fara'id pipeline ── */}
          <View
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-4 pt-4 pb-3 mb-4"
            style={{ shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 }}
          >
            <View className="flex-row items-center gap-2 mb-3">
              <Ionicons name="list-outline" size={18} color="#c9a227" />
              <Text className="text-[14px] font-bold text-slate-700 dark:text-slate-200">
                {t("mirath.fiqhPipeline")}
              </Text>
            </View>

            {pipelineSteps.map((step) => (
              <View key={step.num} className="flex-row gap-3 mb-4">
                <View
                  className="h-7 w-7 rounded-full items-center justify-center mt-0.5 flex-shrink-0"
                  style={{ backgroundColor: step.color + "20" }}
                >
                  <Text className="text-[12px] font-bold" style={{ color: step.color }}>
                    {step.num}
                  </Text>
                </View>
                <View className="flex-1">
                  <View className="flex-row items-center gap-1.5 mb-1">
                    <Ionicons name={step.icon} size={13} color={step.color} />
                    <Text className="text-[13px] font-bold text-slate-800 dark:text-slate-100">
                      {step.title}
                    </Text>
                  </View>
                  <Text className="text-[12px] text-slate-500 dark:text-slate-400 leading-5">
                    {step.rule}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {/* ── Applied calculation ── */}
          <View
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-4 pt-4 pb-3 mb-4"
            style={{ shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 }}
          >
            <View className="flex-row items-center gap-2 mb-3">
              <Ionicons name="calculator-outline" size={18} color="#c9a227" />
              <Text className="text-[14px] font-bold text-slate-700 dark:text-slate-200">
                {t("mirath.appliedToCase")}
              </Text>
            </View>

            {result.explanation.map((line, i) => (
              <View key={i} className="flex-row gap-3 mb-3">
                <View
                  className="h-6 w-6 rounded-full items-center justify-center mt-0.5 flex-shrink-0"
                  style={{ backgroundColor: STEP_COLORS[i % STEP_COLORS.length] + "20" }}
                >
                  <Text className="text-[11px] font-bold" style={{ color: STEP_COLORS[i % STEP_COLORS.length] }}>
                    {i + 1}
                  </Text>
                </View>
                <Text className="flex-1 text-[12px] text-slate-600 dark:text-slate-400 leading-5 mt-0.5">
                  {line}
                </Text>
              </View>
            ))}
          </View>

          {/* ── Blocking rules ── */}
          <View
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-4 pt-4 pb-3 mb-4"
            style={{ shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 }}
          >
            <View className="flex-row items-center gap-2 mb-3">
              <Ionicons name="shield-checkmark-outline" size={18} color="#c9a227" />
              <Text className="text-[14px] font-bold text-slate-700 dark:text-slate-200">
                {t("mirath.blockingRules")}
              </Text>
            </View>

            {/* hasChildren */}
            <View className="flex-row items-start gap-2 mb-2">
              <View className={`h-5 w-5 rounded-full items-center justify-center mt-0.5 flex-shrink-0 ${hasChildren ? "bg-green-100 dark:bg-green-900/30" : "bg-slate-100 dark:bg-slate-800"}`}>
                <Ionicons name={hasChildren ? "checkmark" : "remove"} size={11} color={hasChildren ? "#15803d" : "#94a3b8"} />
              </View>
              <Text className="flex-1 text-[12px] text-slate-600 dark:text-slate-400 leading-5">
                <Text className="font-bold">{t("mirath.hasChildren")}</Text>
                {" = "}
                {hasChildren
                  ? `true (${sons > 0 ? `${sons} ${t("mirath.sons").toLowerCase()}` : ""}${sons > 0 && daughters > 0 ? ", " : ""}${daughters > 0 ? `${daughters} ${t("mirath.daughters").toLowerCase()}` : ""})`
                  : "false"}
              </Text>
            </View>

            {/* hasFather */}
            <View className="flex-row items-start gap-2 mb-3">
              <View className={`h-5 w-5 rounded-full items-center justify-center mt-0.5 flex-shrink-0 ${hasFather ? "bg-green-100 dark:bg-green-900/30" : "bg-slate-100 dark:bg-slate-800"}`}>
                <Ionicons name={hasFather ? "checkmark" : "remove"} size={11} color={hasFather ? "#15803d" : "#94a3b8"} />
              </View>
              <Text className="flex-1 text-[12px] text-slate-600 dark:text-slate-400 leading-5">
                <Text className="font-bold">{t("mirath.hasFather")}</Text>
                {" = "}{hasFather ? "true" : "false"}
              </Text>
            </View>

            {/* Verdict */}
            <View className={`p-3 rounded-xl ${siblingsBlocked ? "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800" : "bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800"}`}>
              <View className="flex-row items-center gap-2">
                <Ionicons
                  name={siblingsBlocked ? "ban-outline" : "checkmark-circle-outline"}
                  size={14}
                  color={siblingsBlocked ? "#dc2626" : "#15803d"}
                />
                <Text className={`text-[12px] font-bold flex-1 ${siblingsBlocked ? "text-red-700 dark:text-red-400" : "text-green-700 dark:text-green-400"}`}>
                  {siblingsBlocked
                    ? t("mirath.siblingsBlocked", {
                        reason: hasChildren
                          ? t("mirath.siblingsBlockedByChildren")
                          : t("mirath.siblingsBlockedByFather"),
                      })
                    : siblings > 0
                      ? t("mirath.siblingsInherit", { count: siblings })
                      : t("mirath.noSiblingsEntered")}
                </Text>
              </View>
            </View>
          </View>

          {/* ── Quranic references ── */}
          <View className="rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 px-4 py-4 mb-4">
            <View className="flex-row items-center gap-2 mb-2">
              <Ionicons name="book-outline" size={16} color="#d97706" />
              <Text className="text-[13px] font-bold text-amber-800 dark:text-amber-300">
                {t("mirath.quranRefs")}
              </Text>
            </View>
            <Text className="text-[12px] text-amber-700 dark:text-amber-400 leading-5">
              {t("mirath.quranRefsText")}
            </Text>
          </View>

          {/* ── Disclaimer ── */}
          <View className="rounded-xl bg-slate-100 dark:bg-slate-800 px-4 py-3 flex-row items-start gap-2">
            <Ionicons name="warning-outline" size={13} color="#64748b" style={{ marginTop: 1 }} />
            <Text className="flex-1 text-[11px] text-slate-500 dark:text-slate-400 leading-4">
              {t("mirath.educationalDisclaimer")}
            </Text>
          </View>

        </View>
      </ScrollView>
    </Screen>
  );
}
