import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View, Pressable, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen } from "../../components/Screen";
import { useMirathiStore } from "../../store/mirathiStore";
import { useAppStore } from "../../store/appStore";
import type { ChildShare, SpouseShare, SiblingShare } from "../../engine/faraidApi";

const COLORS = [
  "#c9a227", "#1e3a5f", "#15803d", "#7c3aed", "#dc2626",
  "#0891b2", "#d97706", "#059669",
];

const MADHAB_LABELS: Record<string, string> = {
  hanafi: "Hanafi", maliki: "Maliki", shafii: "Shafi'i", hanbali: "Hanbali",
};

function fmt(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency", currency: "USD",
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(n);
}

function pct(share: number): string {
  return (share * 100).toFixed(1) + "%";
}

function HeirRow({
  color, label, sublabel, fraction, percentage, amount, perPerson, count,
}: {
  color: string; label: string; sublabel?: string; fraction: string;
  percentage: string; amount: number; perPerson?: number; count?: number;
}) {
  return (
    <View className="flex-row items-center py-3 border-b border-slate-100 dark:border-slate-800">
      <View className="flex-row items-center flex-1 gap-2">
        <View className="h-3 w-3 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
        <View className="flex-1">
          <Text className="text-[13px] font-semibold text-slate-800 dark:text-slate-100">{label}</Text>
          {sublabel && (
            <Text className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">{sublabel}</Text>
          )}
          {count && count > 1 && perPerson !== undefined && (
            <Text className="text-[11px] text-slate-400 dark:text-slate-500">
              {fmt(perPerson)} / person
            </Text>
          )}
        </View>
      </View>
      <View className="items-end ml-2">
        <Text className="text-[13px] font-bold text-slate-800 dark:text-slate-100 tabular-nums">
          {fmt(amount)}
        </Text>
        <Text className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
          {fraction} · {percentage}
        </Text>
      </View>
    </View>
  );
}

interface BarSegment { label: string; pct: number; color: string }

function DistributionBar({ segments }: { segments: BarSegment[] }) {
  if (segments.length === 0) return null;
  return (
    <View>
      <View className="rounded-xl overflow-hidden mb-3" style={{ height: 22 }}>
        <View className="flex-row h-full">
          {segments.map((s, i) => (
            <View key={i} style={{ flex: s.pct, backgroundColor: s.color }} />
          ))}
        </View>
      </View>
      <View className="flex-row flex-wrap gap-x-4 gap-y-1.5">
        {segments.map((s, i) => (
          <View key={i} className="flex-row items-center gap-1.5">
            <View className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: s.color }} />
            <Text className="text-[11px] text-slate-600 dark:text-slate-400">
              {s.label} ({s.pct.toFixed(1)}%)
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

interface ResultScreenProps {
  onBack: () => void;
  onExplain: () => void;
}

export function ResultScreen({ onBack, onExplain }: ResultScreenProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const themePref = useAppStore((s) => s.themePreference);
  const isDark = themePref === "system" ? scheme === "dark" : themePref === "dark";

  const result = useMirathiStore((s) => s.result);
  const deceased = useMirathiStore((s) => s.deceased);

  if (!result) return null;

  // ── Error state ────────────────────────────────────────────────────────────
  if (!result.valid) {
    return (
      <Screen edges={["left", "right"]} showHeader headerTitle={t("mirath.resultTitle")}>
        <View className="flex-1 px-5 items-center justify-center">
          <Ionicons name="alert-circle-outline" size={48} color="#dc2626" />
          <Text className="text-[16px] font-bold text-slate-800 dark:text-slate-100 mt-3 text-center">
            {result.errorMessage ?? t("mirath.invalidInput")}
          </Text>
          <Pressable onPress={onBack} className="mt-4 px-6 py-3 rounded-xl bg-primary active:opacity-80">
            <Text className="text-white font-bold">{t("mirath.goBack")}</Text>
          </Pressable>
        </View>
      </Screen>
    );
  }

  // ── Build bar segments ─────────────────────────────────────────────────────
  const segments: BarSegment[] = [];
  let colorIdx = 0;

  if (result.spouse) {
    const s = result.spouse as SpouseShare;
    segments.push({
      label: s.type === "wife"
        ? s.count > 1 ? `${t("mirath.wifeWives")} (${s.count})` : t("mirath.wifeWives").split(" /")[0]
        : t("mirath.husband"),
      pct: s.share * 100,
      color: COLORS[colorIdx++ % COLORS.length],
    });
  }
  for (const c of result.children) {
    segments.push({
      label: c.type === "son"
        ? c.count > 1 ? `${t("mirath.sons")} (${c.count})` : t("mirath.sons")
        : c.count > 1 ? `${t("mirath.daughters")} (${c.count})` : t("mirath.daughters"),
      pct: (c.amount / result.estate) * 100,
      color: COLORS[colorIdx++ % COLORS.length],
    });
  }
  if (result.father) {
    segments.push({ label: t("mirath.fatherAlive").replace(" (alive)", "").replace(" (vivant)", "").replace(" (hai)", ""), pct: result.father.share * 100, color: COLORS[colorIdx++ % COLORS.length] });
  }
  if (result.siblings) {
    segments.push({ label: `${t("mirath.siblings")} (${result.siblings.count})`, pct: (result.siblings.amount / result.estate) * 100, color: COLORS[colorIdx++ % COLORS.length] });
  }

  const totalDistributed =
    (result.spouse?.amount ?? 0) +
    result.children.reduce((s, c) => s + c.amount, 0) +
    (result.father?.amount ?? 0) +
    (result.siblings?.amount ?? 0);

  const undistributed = Math.max(0, result.estate - totalDistributed);

  return (
    <Screen edges={["left", "right"]} showHeader headerTitle={t("mirath.resultTitle")}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5 pt-3">

          {/* ── Subtitle row ── */}
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-row items-center gap-2">
              <Pressable
                onPress={onBack}
                className="h-8 w-8 rounded-full border border-slate-200 dark:border-slate-700 items-center justify-center active:opacity-70"
              >
                <Ionicons name="arrow-back" size={16} color={isDark ? "#e2e8f0" : "#1e3a5f"} />
              </Pressable>
              <Text className="text-[12px] text-slate-500 dark:text-slate-400">
                {t("mirath.deceasedLabel", {
                  gender: deceased === "male" ? t("mirath.deceasedMale") : t("mirath.deceasedFemale"),
                })}{" · "}{MADHAB_LABELS[result.madhab]}
              </Text>
            </View>
            <Pressable
              onPress={onExplain}
              className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 dark:bg-primary/20 active:opacity-70"
            >
              <Ionicons name="book-outline" size={13} color="#1e3a5f" />
              <Text className="text-[12px] font-semibold text-primary dark:text-blue-300">Fiqh</Text>
            </Pressable>
          </View>

          {/* ── Estate card ── */}
          <View
            className="rounded-2xl bg-primary px-4 py-4 mb-4"
            style={{ shadowColor: "#1e3a5f", shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}
          >
            <Text className="text-[10px] font-bold uppercase tracking-widest text-blue-200 mb-1">
              {t("mirath.netEstate")}
            </Text>
            <Text className="text-[30px] font-bold text-white tabular-nums">
              {fmt(result.estate)}
            </Text>
            <View className="flex-row items-center gap-2 mt-2">
              <View className="px-2 py-0.5 rounded-full bg-white/20">
                <Text className="text-[11px] text-white font-semibold">{MADHAB_LABELS[result.madhab]}</Text>
              </View>
              <View className="px-2 py-0.5 rounded-full bg-white/20">
                <Text className="text-[11px] text-white font-semibold">
                  {deceased === "male" ? t("mirath.deceasedMale") : t("mirath.deceasedFemale")}
                </Text>
              </View>
            </View>
          </View>

          {/* ── Distribution chart ── */}
          <View
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-4 pt-4 pb-4 mb-4"
            style={{ shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 }}
          >
            <View className="flex-row items-center gap-2 mb-3">
              <Ionicons name="pie-chart-outline" size={18} color="#c9a227" />
              <Text className="text-[14px] font-bold text-slate-700 dark:text-slate-200">
                {t("mirath.distribution")}
              </Text>
            </View>
            <DistributionBar segments={segments} />
          </View>

          {/* ── Heir shares ── */}
          <View
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-4 pt-4 pb-3 mb-4"
            style={{ shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 }}
          >
            <View className="flex-row items-center gap-2 mb-2">
              <Ionicons name="people-outline" size={18} color="#c9a227" />
              <Text className="text-[14px] font-bold text-slate-700 dark:text-slate-200">
                {t("mirath.heirShares")}
              </Text>
            </View>

            {result.spouse && (() => {
              const s = result.spouse as SpouseShare;
              const label = s.type === "wife"
                ? s.count > 1 ? `${t("mirath.wifeWives")} (${s.count})` : t("mirath.wifeWives").split(" /")[0]
                : t("mirath.husband");
              return (
                <HeirRow
                  color={COLORS[0]}
                  label={label}
                  sublabel={t("mirath.fixedShare", { frac: s.fractionLabel })}
                  fraction={s.fractionLabel}
                  percentage={pct(s.share)}
                  amount={s.amount}
                  perPerson={s.perPerson}
                  count={s.count}
                />
              );
            })()}

            {result.children.map((c: ChildShare, i) => {
              const label = c.type === "son"
                ? c.count > 1 ? `${t("mirath.sons")} (${c.count})` : t("mirath.sons")
                : c.count > 1 ? `${t("mirath.daughters")} (${c.count})` : t("mirath.daughters");
              const units = c.type === "son" ? c.count * 2 : c.count;
              const totalUnits = result.children.reduce(
                (s, x) => s + (x.type === "son" ? x.count * 2 : x.count), 0,
              );
              return (
                <HeirRow
                  key={`child-${i}`}
                  color={COLORS[(i + 1) % COLORS.length]}
                  label={label}
                  sublabel={t("mirath.residuaryAsaba", { units, total: totalUnits })}
                  fraction={`${units}/${totalUnits}`}
                  percentage={pct(c.amount / result.estate)}
                  amount={c.amount}
                  perPerson={c.perPerson}
                  count={c.count}
                />
              );
            })}

            {result.father && (
              <HeirRow
                color={COLORS[3 % COLORS.length]}
                label={t("mirath.fatherAlive").replace(" (alive)", "").replace(" (vivant)", "").replace(" (hai)", "")}
                sublabel={t("mirath.residuaryFull")}
                fraction="Residue"
                percentage={pct(result.father.share)}
                amount={result.father.amount}
              />
            )}

            {result.siblings && (() => {
              const s = result.siblings as SiblingShare;
              return (
                <HeirRow
                  color={COLORS[4 % COLORS.length]}
                  label={`${t("mirath.siblings")} (${s.count})`}
                  sublabel={t("mirath.residuaryNoChildrenFather")}
                  fraction="Residue"
                  percentage={pct(s.amount / result.estate)}
                  amount={s.amount}
                  perPerson={s.perPerson}
                  count={s.count}
                />
              );
            })()}

            <View className="flex-row items-center pt-3 mt-1">
              <Text className="flex-1 text-[14px] font-bold text-slate-800 dark:text-slate-100">
                {t("mirath.totalDistributed")}
              </Text>
              <Text className="text-[14px] font-bold text-accent dark:text-accent-muted tabular-nums">
                {fmt(totalDistributed)}
              </Text>
            </View>

            {undistributed > 0.01 && (
              <View className="flex-row items-center pt-1">
                <Text className="flex-1 text-[12px] text-slate-500 dark:text-slate-400">
                  {t("mirath.undistributed")}
                </Text>
                <Text className="text-[12px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {fmt(undistributed)}
                </Text>
              </View>
            )}
          </View>

          {/* ── Fiqh button ── */}
          <Pressable
            onPress={onExplain}
            className="rounded-2xl border border-primary/30 bg-primary/5 dark:bg-primary/10 px-4 py-4 flex-row items-center gap-3 active:opacity-70"
          >
            <View className="h-10 w-10 rounded-xl bg-primary/10 items-center justify-center">
              <Ionicons name="book-outline" size={20} color="#1e3a5f" />
            </View>
            <View className="flex-1">
              <Text className="text-[13px] font-bold text-primary dark:text-blue-300">
                {t("mirath.viewFiqh")}
              </Text>
              <Text className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {t("mirath.viewFiqhSub")}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={isDark ? "#94a3b8" : "#64748b"} />
          </Pressable>

        </View>
      </ScrollView>
    </Screen>
  );
}
