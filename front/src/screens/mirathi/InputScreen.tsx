import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, TextInput, View, Pressable, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen } from "../../components/Screen";
import { useMirathiStore } from "../../store/mirathiStore";
import { useAppStore } from "../../store/appStore";
import type { Madhab } from "../../engine/inheritanceTypes";

// ─── Madhhab options ──────────────────────────────────────────────────────────

const MADHAB_KEYS: Madhab[] = ["hanafi", "maliki", "shafii", "hanbali"];
const MADHAB_LABELS: Record<Madhab, string> = {
  hanafi: "Hanafi",
  maliki: "Maliki",
  shafii: "Shafi'i",
  hanbali: "Hanbali",
};
const MADHAB_DESCS: Record<Madhab, string> = {
  hanafi: "Radd to non-spouse heirs",
  maliki: "No Radd; surplus to Bayt al-Mal",
  shafii: "No Radd; surplus to Bayt al-Mal",
  hanbali: "Radd includes spouse",
};

// ─── Small reusable components ────────────────────────────────────────────────

function SectionLabel({ label }: { label: string }) {
  return (
    <Text className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500 mt-4 mb-1 px-1">
      {label}
    </Text>
  );
}

function MoneyInput({
  label,
  value,
  onChange,
  isDark,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  isDark: boolean;
  hint?: string;
}) {
  return (
    <View className="mb-3">
      <Text className="text-[12px] font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
        {label}
      </Text>
      <View className="flex-row items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5">
        <Text className="text-slate-400 dark:text-slate-500 mr-1.5 text-[14px]">$</Text>
        <TextInput
          value={value}
          onChangeText={onChange}
          keyboardType="decimal-pad"
          placeholder="0"
          placeholderTextColor={isDark ? "#475569" : "#94a3b8"}
          style={{ flex: 1, fontSize: 14, color: isDark ? "#f1f5f9" : "#0f172a", padding: 0 }}
        />
      </View>
      {hint && (
        <Text className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">{hint}</Text>
      )}
    </View>
  );
}

function Stepper({
  label,
  value,
  onChange,
  isDark,
  max = 20,
  hint,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  isDark: boolean;
  max?: number;
  hint?: string;
}) {
  return (
    <View className="py-3 border-b border-slate-100 dark:border-slate-800">
      <View className="flex-row items-center justify-between">
        <View className="flex-1 pr-3">
          <Text className="text-[14px] text-slate-700 dark:text-slate-200 font-medium">{label}</Text>
          {hint && (
            <Text className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">{hint}</Text>
          )}
        </View>
        <View className="flex-row items-center gap-3">
          <Pressable
            onPress={() => onChange(Math.max(0, value - 1))}
            className="h-8 w-8 rounded-full border border-slate-300 dark:border-slate-600 items-center justify-center active:opacity-70"
          >
            <Ionicons name="remove" size={14} color={isDark ? "#94a3b8" : "#64748b"} />
          </Pressable>
          <Text className="text-[16px] font-bold text-slate-800 dark:text-slate-100 w-6 text-center tabular-nums">
            {value}
          </Text>
          <Pressable
            onPress={() => onChange(Math.min(max, value + 1))}
            className="h-8 w-8 rounded-full border border-slate-300 dark:border-slate-600 items-center justify-center active:opacity-70"
          >
            <Ionicons name="add" size={14} color={isDark ? "#94a3b8" : "#64748b"} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function Toggle({
  label,
  value,
  onToggle,
}: {
  label: string;
  value: boolean;
  onToggle: () => void;
  isDark: boolean;
}) {
  return (
    <Pressable
      onPress={onToggle}
      className="flex-row items-center justify-between py-3 border-b border-slate-100 dark:border-slate-800 active:opacity-70"
    >
      <Text className="text-[14px] text-slate-700 dark:text-slate-200 font-medium flex-1">
        {label}
      </Text>
      <View
        className={`h-6 w-6 rounded-md border-2 items-center justify-center ${
          value
            ? "bg-primary border-primary"
            : "bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600"
        }`}
      >
        {value && <Ionicons name="checkmark" size={14} color="#fff" />}
      </View>
    </Pressable>
  );
}

// ─── InputScreen ──────────────────────────────────────────────────────────────

interface InputScreenProps {
  onCalculate: () => void;
}

export function InputScreen({ onCalculate }: InputScreenProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const themePref = useAppStore((s) => s.themePreference);
  const isDark = themePref === "system" ? scheme === "dark" : themePref === "dark";

  const {
    deceased, setDeceased,
    totalEstate, setTotalEstate,
    debts, setDebts,
    funeralCosts, setFuneralCosts,
    wasiyyah, setWasiyyah,
    madhab, setMadhab,
    wives, setWives,
    husband, setHusband,
    sons, setSons,
    daughters, setDaughters,
    hasFather, setHasFather,
    siblings, setSiblings,
    calculate, reset,
  } = useMirathiStore();

  const hasChildren = sons > 0 || daughters > 0;
  const siblingsBlocked = hasChildren || hasFather;

  const handleCalculate = () => {
    calculate();
    onCalculate();
  };

  return (
    <Screen edges={["left", "right"]} showHeader headerTitle={t("mirath.screenTitle")}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View className="px-5 py-5">

          {/* ── Subtitle + Reset ── */}
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-[13px] text-slate-500 dark:text-slate-400 flex-1">
              {t("mirath.screenSubtitle")}
            </Text>
            <Pressable
              onPress={reset}
              className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 active:opacity-70 ml-3"
            >
              <Ionicons name="refresh-outline" size={13} color={isDark ? "#94a3b8" : "#64748b"} />
              <Text className="text-[12px] text-slate-500 dark:text-slate-400">{t("mirath.reset")}</Text>
            </Pressable>
          </View>

          {/* ── STEP 1: Who is the deceased? ── */}
          <View
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-4 pt-4 pb-4 mb-3"
            style={{ shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 }}
          >
            <View className="flex-row items-center gap-2 mb-2">
              <View className="h-6 w-6 rounded-full bg-primary items-center justify-center">
                <Text className="text-white text-[11px] font-bold">1</Text>
              </View>
              <Text className="text-[14px] font-bold text-slate-700 dark:text-slate-200">
                {t("mirath.whoIsDeceased")}
              </Text>
            </View>
            <Text className="text-[11px] text-slate-500 dark:text-slate-400 mb-3 leading-4">
              {t("mirath.whoIsDeceasedHint")}
            </Text>
            <View className="flex-row gap-3">
              {(["male", "female"] as const).map((d) => (
                <Pressable
                  key={d}
                  onPress={() => setDeceased(d)}
                  className={`flex-1 py-3 rounded-xl border items-center active:opacity-70 ${
                    deceased === d
                      ? "bg-primary border-primary"
                      : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  <Ionicons
                    name={d === "male" ? "man-outline" : "woman-outline"}
                    size={20}
                    color={deceased === d ? "#fff" : isDark ? "#94a3b8" : "#64748b"}
                  />
                  <Text className={`text-[13px] font-bold mt-1 ${deceased === d ? "text-white" : "text-slate-700 dark:text-slate-200"}`}>
                    {d === "male" ? t("mirath.deceasedMale") : t("mirath.deceasedFemale")}
                  </Text>
                  <Text className={`text-[10px] mt-0.5 ${deceased === d ? "text-blue-200" : "text-slate-400 dark:text-slate-500"}`}>
                    {d === "male" ? t("mirath.leavesWives") : t("mirath.leavesHusband")}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* ── STEP 2: Madhhab ── */}
          <View
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-4 pt-4 pb-3 mb-3"
            style={{ shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 }}
          >
            <View className="flex-row items-center gap-2 mb-3">
              <View className="h-6 w-6 rounded-full bg-accent items-center justify-center">
                <Text className="text-white text-[11px] font-bold">2</Text>
              </View>
              <Text className="text-[14px] font-bold text-slate-700 dark:text-slate-200">
                {t("mirath.madhab")}
              </Text>
            </View>
            <View className="flex-row flex-wrap gap-2">
              {MADHAB_KEYS.map((m) => (
                <Pressable
                  key={m}
                  onPress={() => setMadhab(m)}
                  className={`px-3 py-2 rounded-xl border active:opacity-70 ${
                    madhab === m
                      ? "bg-primary border-primary"
                      : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  <Text className={`text-[13px] font-bold ${madhab === m ? "text-white" : "text-slate-700 dark:text-slate-200"}`}>
                    {MADHAB_LABELS[m]}
                  </Text>
                  <Text className={`text-[10px] mt-0.5 ${madhab === m ? "text-blue-200" : "text-slate-400 dark:text-slate-500"}`}>
                    {MADHAB_DESCS[m]}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* ── STEP 3: Estate ── */}
          <View
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-4 pt-4 pb-3 mb-3"
            style={{ shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 }}
          >
            <View className="flex-row items-center gap-2 mb-3">
              <View className="h-6 w-6 rounded-full bg-green-600 items-center justify-center">
                <Text className="text-white text-[11px] font-bold">3</Text>
              </View>
              <Text className="text-[14px] font-bold text-slate-700 dark:text-slate-200">
                {t("mirath.estateDetails")}
              </Text>
            </View>
            <MoneyInput label={t("mirath.totalEstate")} value={totalEstate} onChange={setTotalEstate} isDark={isDark} />
            <MoneyInput label={t("mirath.debts")} value={debts} onChange={setDebts} isDark={isDark} hint={t("mirath.debtsHint")} />
            <MoneyInput label={t("mirath.funeralCosts")} value={funeralCosts} onChange={setFuneralCosts} isDark={isDark} hint={t("mirath.funeralHint")} />
            <MoneyInput label={t("mirath.wasiyyah")} value={wasiyyah} onChange={setWasiyyah} isDark={isDark} hint={t("mirath.wasiyyahHint")} />
          </View>

          {/* ── STEP 4: Heirs ── */}
          <View
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-4 pt-4 pb-2 mb-3"
            style={{ shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 }}
          >
            <View className="flex-row items-center gap-2 mb-2">
              <View className="h-6 w-6 rounded-full bg-purple-600 items-center justify-center">
                <Text className="text-white text-[11px] font-bold">4</Text>
              </View>
              <Text className="text-[14px] font-bold text-slate-700 dark:text-slate-200">
                {t("mirath.heirs")}
              </Text>
            </View>

            <SectionLabel label={t("mirath.spouse")} />
            {deceased === "male" ? (
              <Stepper
                label={t("mirath.wifeWives")}
                value={wives}
                onChange={setWives}
                isDark={isDark}
                max={4}
                hint={t("mirath.wifeHint", { frac: hasChildren ? "1/8" : "1/4" })}
              />
            ) : (
              <Toggle
                label={t("mirath.husband")}
                value={husband > 0}
                onToggle={() => setHusband(husband > 0 ? 0 : 1)}
                isDark={isDark}
              />
            )}

            <SectionLabel label={t("mirath.children")} />
            <Stepper label={t("mirath.sons")} value={sons} onChange={setSons} isDark={isDark} hint={t("mirath.sonsHint")} />
            <Stepper label={t("mirath.daughters")} value={daughters} onChange={setDaughters} isDark={isDark} hint={t("mirath.daughtersHint")} />

            <SectionLabel label={t("mirath.parents")} />
            <Toggle
              label={t("mirath.fatherAlive")}
              value={hasFather}
              onToggle={() => setHasFather(!hasFather)}
              isDark={isDark}
            />

            <SectionLabel label={t("mirath.siblings")} />
            {siblingsBlocked ? (
              <View className="py-3 flex-row items-center gap-2">
                <Ionicons name="ban-outline" size={16} color="#dc2626" />
                <Text className="text-[13px] text-red-500 dark:text-red-400 flex-1">
                  {hasChildren
                    ? t("mirath.siblingsBlockedChildren")
                    : t("mirath.siblingsBlockedFather")}
                </Text>
              </View>
            ) : (
              <Stepper
                label={t("mirath.siblingsField")}
                value={siblings}
                onChange={setSiblings}
                isDark={isDark}
                hint={t("mirath.siblingsHint")}
              />
            )}
            <View className="h-2" />
          </View>

          {/* ── Blocking banner ── */}
          {siblingsBlocked && siblings > 0 && (
            <View className="rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-4 py-3 flex-row items-start gap-2 mb-3">
              <Ionicons name="ban-outline" size={14} color="#dc2626" style={{ marginTop: 1 }} />
              <Text className="flex-1 text-[11px] text-red-700 dark:text-red-400 leading-4">
                {t("mirath.siblingsBlockedBanner", {
                  count: siblings,
                  reason: hasChildren
                    ? t("mirath.siblingsBlockedByChildren")
                    : t("mirath.siblingsBlockedByFather"),
                })}
              </Text>
            </View>
          )}

          {/* ── Calculate Button ── */}
          <Pressable
            onPress={handleCalculate}
            className="rounded-2xl bg-primary py-4 items-center active:opacity-80 mb-3"
            style={{ shadowColor: "#1e3a5f", shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}
          >
            <Text className="text-white font-bold text-[16px] tracking-wide">
              {t("mirath.calculate")}
            </Text>
          </Pressable>

          {/* ── Disclaimer ── */}
          <View className="rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 px-4 py-3 flex-row items-start gap-2 mb-2">
            <Ionicons name="information-circle-outline" size={15} color="#d97706" style={{ marginTop: 1 }} />
            <Text className="flex-1 text-[11px] text-amber-700 dark:text-amber-400 leading-4">
              {t("mirath.disclaimer")}
            </Text>
          </View>

        </View>
      </ScrollView>
    </Screen>
  );
}
