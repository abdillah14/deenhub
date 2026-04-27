import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useColorScheme,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Screen } from "../components/Screen";
import type { ZakatCurrencyCode } from "../constants/zakatCurrencies";
import { ZAKAT_CURRENCIES } from "../constants/zakatCurrencies";
import type { ZakatResult, ZakatType, WeightUnit } from "../engine/zakatEngine";
import { computeZakat, NISAB_GOLD_GRAMS, NISAB_SILVER_GRAMS } from "../engine/zakatEngine";
import { formatZakatMoney, parseMoney } from "../lib/zakat";
import { useAppStore } from "../store/appStore";

const SPIRIT_VERSE =
  '"The example of those who spend their wealth in the way of Allah is like a seed of grain which grows seven spikes; in each spike is a hundred grains." (2:261)';

function Field({
  label, value, onChangeText, prefix, isDark, placeholder,
}: {
  label: string; value: string; onChangeText: (s: string) => void;
  prefix?: string; isDark: boolean; placeholder?: string;
}) {
  return (
    <View className="mb-3">
      <Text className="text-[12px] text-slate-500 dark:text-slate-400 mb-1.5 font-medium">{label}</Text>
      <View className="flex-row items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-3">
        {prefix ? <Text className="text-slate-400 dark:text-slate-500 mr-1.5 text-[15px] font-medium">{prefix}</Text> : null}
        <TextInput
          value={value} onChangeText={onChangeText} keyboardType="decimal-pad"
          placeholder={placeholder ?? "0.00"} placeholderTextColor={isDark ? "#475569" : "#94a3b8"}
          style={{ flex: 1, fontSize: 15, color: isDark ? "#f1f5f9" : "#0f172a", padding: 0 }}
        />
      </View>
    </View>
  );
}

function SectionHeader({ icon, label, iconColor }: {
  icon: keyof typeof Ionicons.glyphMap; label: string; iconColor: string;
}) {
  return (
    <View className="flex-row items-center gap-2 mb-4 mt-2">
      <Ionicons name={icon} size={20} color={iconColor} />
      <Text className="text-[17px] font-bold text-slate-800 dark:text-slate-100">{label}</Text>
    </View>
  );
}

function TypeTab({ icon, label, active, onPress }: {
  icon: keyof typeof Ionicons.glyphMap; label: string; active: boolean; onPress: () => void
}) {
  return (
    <Pressable onPress={onPress}
      className={`flex-1 py-2 rounded-xl items-center border flex-row justify-center gap-1.5 ${active ? "bg-green-700 border-green-700" : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"}`}>
      <Ionicons name={icon} size={14} color={active ? "#fff" : "#64748b"} />
      <Text className={`text-[13px] font-bold ${active ? "text-white" : "text-slate-600 dark:text-slate-300"}`}>{label}</Text>
    </Pressable>
  );
}

function UnitToggle({ unit, onChange }: { unit: WeightUnit; onChange: (u: WeightUnit) => void }) {
  return (
    <View className="flex-row gap-2 mb-3 items-center">
      {(["g", "kg"] as WeightUnit[]).map((u) => (
        <Pressable key={u} onPress={() => onChange(u)}
          className={`px-4 py-1.5 rounded-lg border ${unit === u ? "bg-green-700 border-green-700" : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"}`}>
          <Text className={`text-[13px] font-semibold ${unit === u ? "text-white" : "text-slate-600 dark:text-slate-300"}`}>{u}</Text>
        </Pressable>
      ))}
      <Text className="text-[12px] text-slate-400 dark:text-slate-500 ml-1">weight unit</Text>
    </View>
  );
}

export function ZakatScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const themePref = useAppStore((s) => s.themePreference);
  const isDark = themePref === "system" ? scheme === "dark" : themePref === "dark";

  const [zakatType, setZakatType] = useState<ZakatType>("cash");
  const [currency, setCurrency] = useState<ZakatCurrencyCode>("USD");
  const currencySymbol = ZAKAT_CURRENCIES.find((c) => c.code === currency)?.symbol ?? "$";
  const currencyTabs: ZakatCurrencyCode[] = ["USD", "TZS", "EUR"];

  // Cash
  const [cash, setCash] = useState("");
  const [bankSavings, setBankSavings] = useState("");
  const [businessAssets, setBusinessAssets] = useState("");
  const [investments, setInvestments] = useState("");

  // Gold
  const [goldWeight, setGoldWeight] = useState("");
  const [goldUnit, setGoldUnit] = useState<WeightUnit>("g");
  const [goldPrice, setGoldPrice] = useState("");

  // Silver
  const [silverWeight, setSilverWeight] = useState("");
  const [silverUnit, setSilverUnit] = useState<WeightUnit>("g");
  const [silverPrice, setSilverPrice] = useState("");

  // Common
  const [debts, setDebts] = useState("");
  const [hawl, setHawl] = useState(true);

  // Nisab for cash — direct currency value
  const [nisabCash, setNisabCash] = useState("");

  const [result, setResult] = useState<ZakatResult | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  const reset = () => setResult(null);
  const fmtCurrency = (n: number) => formatZakatMoney(n, currency);

  const calculate = () => {
    const nisabCashEquivalent = zakatType === "cash" ? parseMoney(nisabCash) : undefined;
    const res = computeZakat({
      zakatType,
      cash: parseMoney(cash),
      bankSavings: parseMoney(bankSavings),
      businessAssets: parseMoney(businessAssets),
      investments: parseMoney(investments),
      goldWeight: parseMoney(goldWeight),
      goldUnit,
      goldPricePerGram: parseMoney(goldPrice),
      silverWeight: parseMoney(silverWeight),
      silverUnit,
      silverPricePerGram: parseMoney(silverPrice),
      debtsShortTerm: parseMoney(debts),
      hasHeldForOneYear: hawl,
    }, nisabCashEquivalent);
    setResult(res);
    setShowExplanation(false);
  };

  return (
    <Screen edges={["left", "right"]} showHeader>
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View className="px-5">

          {/* Title */}
          <Text className="text-[24px] font-bold text-slate-900 dark:text-slate-50 mb-1">{t("zakat.title")}</Text>
          <Text className="text-[13px] text-slate-500 dark:text-slate-400 mb-5 leading-5">{t("zakat.pageSubtitle")}</Text>

          {/* Zakat type tabs */}
          <View className="flex-row gap-2 mb-5">
            <TypeTab icon="cash-outline"    label="Cash"   active={zakatType === "cash"}   onPress={() => { setZakatType("cash");   reset(); }} />
            <TypeTab icon="diamond-outline" label="Gold"   active={zakatType === "gold"}   onPress={() => { setZakatType("gold");   reset(); }} />
            <TypeTab icon="ellipse-outline" label="Silver" active={zakatType === "silver"} onPress={() => { setZakatType("silver"); reset(); }} />
          </View>

          {/* Result card */}
          <View className="rounded-2xl bg-green-700 dark:bg-green-800 px-5 py-5 mb-6"
            style={{ shadowColor: "#15803d", shadowOpacity: 0.25, shadowRadius: 10, elevation: 4 }}>
            <Text className="text-[10px] font-bold uppercase tracking-[0.22em] text-green-200 mb-2">Total Zakat Payable</Text>
            <Text className="text-[36px] font-bold text-white leading-tight">
              {result ? fmtCurrency(result.zakatAmount) : `${currencySymbol}0.00`}
            </Text>
            {result ? (
              <View className="mt-2 gap-1">
                <View className="flex-row items-center gap-1.5">
                  <View className={`h-2 w-2 rounded-full ${result.isZakatDue ? "bg-green-300" : "bg-red-300"}`} />
                  <Text className="text-[12px] text-green-200">
                    {result.isZakatDue ? `Zakat is due · Net: ${fmtCurrency(result.netWealth)}` : "Zakat is NOT due"}
                  </Text>
                </View>
                {result.isZakatDue && (
                  <View className="flex-row items-center gap-1.5">
                    <View className="h-2 w-2 rounded-full bg-green-400/60" />
                    <Text className="text-[12px] text-green-300">
                      Nisab: {result.unit === "grams" ? `${result.nisabUsed} g` : fmtCurrency(result.nisabUsed)}
                    </Text>
                  </View>
                )}
              </View>
            ) : (
              <View className="flex-row items-center gap-1.5 mt-2">
                <View className="h-2 w-2 rounded-full bg-green-400/60" />
                <Text className="text-[12px] text-green-300/80">Select a type and fill in your assets below</Text>
              </View>
            )}
          </View>

          {/* ── CASH INPUTS ── */}
          {zakatType === "cash" && (
            <>
              {/* Currency selector */}
              <View className="flex-row gap-2 mb-4">
                {currencyTabs.map((code) => {
                  const active = currency === code;
                  return (
                    <Pressable key={code} onPress={() => { setCurrency(code); reset(); }}
                      className={`px-4 py-1.5 rounded-lg border ${active ? "bg-green-700 border-green-700" : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"}`}>
                      <Text className={`text-[13px] font-bold ${active ? "text-white" : "text-slate-600 dark:text-slate-300"}`}>{code}</Text>
                    </Pressable>
                  );
                })}
              </View>

              <View className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-4 pt-4 pb-2 mb-4"
                style={{ shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 }}>
                <SectionHeader icon="wallet-outline" label="Wealth & Assets" iconColor="#15803d" />
                <Field label="Cash on Hand" value={cash} onChangeText={(v) => { setCash(v); reset(); }} prefix={`${currencySymbol} `} isDark={isDark} />
                <Field label="Bank Savings" value={bankSavings} onChangeText={(v) => { setBankSavings(v); reset(); }} prefix={`${currencySymbol} `} isDark={isDark} />
                <Field label="Business Assets" value={businessAssets} onChangeText={(v) => { setBusinessAssets(v); reset(); }} prefix={`${currencySymbol} `} isDark={isDark} />
                <Field label="Investments (Stocks, Funds, etc.)" value={investments} onChangeText={(v) => { setInvestments(v); reset(); }} prefix={`${currencySymbol} `} isDark={isDark} />
              </View>

              {/* Nisab — direct currency value */}
              <View className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-4 pt-4 pb-3 mb-4"
                style={{ shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 }}>
                <SectionHeader icon="options-outline" label="Nisab Threshold" iconColor="#d97706" />
                <Text className="text-[12px] text-slate-500 dark:text-slate-400 mb-3 leading-5">
                  Enter the Nisab amount in your currency. Zakat is only due if your net wealth exceeds this.
                </Text>
                <Field
                  label={`Nisab Amount (${currency})`}
                  value={nisabCash}
                  onChangeText={(v) => { setNisabCash(v); reset(); }}
                  prefix={`${currencySymbol} `}
                  isDark={isDark}
                  placeholder="e.g. 5000.00"
                />
              </View>
            </>
          )}

          {/* ── GOLD INPUTS ── */}
          {zakatType === "gold" && (
            <View className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-4 pt-4 pb-2 mb-4"
              style={{ shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 }}>
              <SectionHeader icon="diamond-outline" label="Gold Holdings" iconColor="#d97706" />
              <Text className="text-[12px] text-slate-500 dark:text-slate-400 mb-3 leading-5">
                Nisab for gold = {NISAB_GOLD_GRAMS} grams. Enter your total gold weight and current market price.
              </Text>
              <UnitToggle unit={goldUnit} onChange={(u) => { setGoldUnit(u); reset(); }} />
              <Field label={`Gold Weight (${goldUnit})`} value={goldWeight} onChangeText={(v) => { setGoldWeight(v); reset(); }} isDark={isDark} placeholder="e.g. 100" />
              <Field label={`Gold Price per Gram (${currency})`} value={goldPrice} onChangeText={(v) => { setGoldPrice(v); reset(); }} prefix={`${currencySymbol} `} isDark={isDark} placeholder="e.g. 95.00" />
              {goldWeight && goldPrice ? (
                <Text className="text-[11px] text-amber-600 dark:text-amber-400 mb-2">
                  Gold value ≈ {fmtCurrency(
                    (goldUnit === "kg" ? parseMoney(goldWeight) * 1000 : parseMoney(goldWeight)) * parseMoney(goldPrice)
                  )}
                </Text>
              ) : null}
            </View>
          )}

          {/* ── SILVER INPUTS ── */}
          {zakatType === "silver" && (
            <View className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-4 pt-4 pb-2 mb-4"
              style={{ shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 }}>
              <SectionHeader icon="ellipse-outline" label="Silver Holdings" iconColor="#64748b" />
              <Text className="text-[12px] text-slate-500 dark:text-slate-400 mb-3 leading-5">
                Nisab for silver = {NISAB_SILVER_GRAMS} grams. Enter your total silver weight and current market price.
              </Text>
              <UnitToggle unit={silverUnit} onChange={(u) => { setSilverUnit(u); reset(); }} />
              <Field label={`Silver Weight (${silverUnit})`} value={silverWeight} onChangeText={(v) => { setSilverWeight(v); reset(); }} isDark={isDark} placeholder="e.g. 600" />
              <Field label={`Silver Price per Gram (${currency})`} value={silverPrice} onChangeText={(v) => { setSilverPrice(v); reset(); }} prefix={`${currencySymbol} `} isDark={isDark} placeholder="e.g. 1.10" />
              {silverWeight && silverPrice ? (
                <Text className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">
                  Silver value ≈ {fmtCurrency(
                    (silverUnit === "kg" ? parseMoney(silverWeight) * 1000 : parseMoney(silverWeight)) * parseMoney(silverPrice)
                  )}
                </Text>
              ) : null}
            </View>
          )}

          {/* ── DEBTS & HAWL (common) ── */}
          <View className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-4 pt-4 pb-3 mb-4"
            style={{ shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 }}>
            <SectionHeader icon="trending-down-outline" label="Liabilities & Hawl" iconColor="#dc2626" />
            <Field label="Short-term Debts Due" value={debts} onChangeText={(v) => { setDebts(v); reset(); }}
              prefix={zakatType === "cash" ? `${currencySymbol} ` : undefined} isDark={isDark} />
            <View className="flex-row items-center justify-between py-2">
              <View className="flex-1 mr-4">
                <Text className="text-[13px] font-medium text-slate-700 dark:text-slate-200">Held for one lunar year (Hawl)?</Text>
                <Text className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">Zakat is only due if wealth has been held for a full Islamic year.</Text>
              </View>
              <Pressable onPress={() => { setHawl(!hawl); reset(); }}
                className={`w-12 h-7 rounded-full justify-center px-0.5 ${hawl ? "bg-green-600" : "bg-slate-300 dark:bg-slate-600"}`}>
                <View className={`w-6 h-6 rounded-full bg-white shadow-sm ${hawl ? "self-end" : "self-start"}`} />
              </Pressable>
            </View>
          </View>

          {/* Calculate button */}
          <Pressable onPress={calculate}
            className="rounded-2xl bg-green-700 py-4 items-center mb-5 active:opacity-90"
            style={{ shadowColor: "#15803d", shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}>
            <Text className="text-white font-bold text-[16px]">{t("zakat.calculate")}</Text>
          </Pressable>

          {/* Explanation panel */}
          {result && (
            <View className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-4 pt-4 pb-3 mb-5"
              style={{ shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 }}>
              <Pressable onPress={() => setShowExplanation(!showExplanation)}
                className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-2">
                  <Ionicons name="information-circle-outline" size={20} color="#15803d" />
                  <Text className="text-[15px] font-bold text-slate-800 dark:text-slate-100">Calculation Steps</Text>
                </View>
                <Ionicons name={showExplanation ? "chevron-up" : "chevron-down"} size={18} color="#64748b" />
              </Pressable>
              {showExplanation && (
                <View className="mt-3 gap-2">
                  {result.explanation.map((line, i) => (
                    <View key={i} className="flex-row gap-2">
                      <Text className="text-[11px] text-green-600 dark:text-green-400 font-bold mt-0.5">{i + 1}.</Text>
                      <Text className="text-[12px] text-slate-600 dark:text-slate-300 leading-5 flex-1">{line}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          {/* Breakdown card */}
          {result?.isZakatDue && (
            <View className="rounded-2xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 px-4 py-4 mb-5">
              <Text className="text-[13px] font-bold text-green-800 dark:text-green-300 mb-3">Summary</Text>
              {result.zakatType === "cash" && (
                <>
                  {result.breakdown.cash !== undefined && result.breakdown.cash > 0 && (
                    <Row label="Cash on Hand" value={fmtCurrency(result.breakdown.cash)} />
                  )}
                  {result.breakdown.bankSavings !== undefined && result.breakdown.bankSavings > 0 && (
                    <Row label="Bank Savings" value={fmtCurrency(result.breakdown.bankSavings)} />
                  )}
                  {result.breakdown.businessAssets !== undefined && result.breakdown.businessAssets > 0 && (
                    <Row label="Business Assets" value={fmtCurrency(result.breakdown.businessAssets)} />
                  )}
                  {result.breakdown.investments !== undefined && result.breakdown.investments > 0 && (
                    <Row label="Investments" value={fmtCurrency(result.breakdown.investments)} />
                  )}
                </>
              )}
              {result.zakatType === "gold" && result.breakdown.goldWeightGrams !== undefined && (
                <Row label="Gold Weight" value={`${result.breakdown.goldWeightGrams.toFixed(2)} g`} />
              )}
              {result.zakatType === "silver" && result.breakdown.silverWeightGrams !== undefined && (
                <Row label="Silver Weight" value={`${result.breakdown.silverWeightGrams.toFixed(2)} g`} />
              )}
              <Row label="Total Wealth" value={fmtCurrency(result.breakdown.totalWealth)} />
              {result.breakdown.debtsDeducted > 0 && (
                <Row label="Debts Deducted" value={`− ${fmtCurrency(result.breakdown.debtsDeducted)}`} />
              )}
              <View className="h-px bg-green-200 dark:bg-green-700 my-2" />
              <Row label="Net Zakatable Wealth" value={fmtCurrency(result.netWealth)} bold />
              <Row label="Zakat Due (2.5%)" value={fmtCurrency(result.zakatAmount)} bold />
            </View>
          )}

          {/* Spirit of Zakat */}
          <View className="rounded-2xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 px-4 py-4 flex-row items-start gap-3">
            <View className="h-10 w-10 rounded-xl bg-green-100 dark:bg-green-900/40 items-center justify-center mt-0.5">
              <Ionicons name="leaf-outline" size={20} color="#15803d" />
            </View>
            <View className="flex-1">
              <Text className="text-[13px] font-bold text-green-800 dark:text-green-300 mb-1">Spirit of Zakat</Text>
              <Text className="text-[12px] text-green-700 dark:text-green-400 leading-5 italic">{SPIRIT_VERSE}</Text>
            </View>
          </View>

        </View>
      </ScrollView>
    </Screen>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View className="flex-row justify-between items-center py-1">
      <Text className={`text-[12px] ${bold ? "font-bold text-green-800 dark:text-green-200" : "text-green-700 dark:text-green-400"}`}>{label}</Text>
      <Text className={`text-[12px] ${bold ? "font-bold text-green-800 dark:text-green-200" : "text-green-700 dark:text-green-400"}`}>{value}</Text>
    </View>
  );
}
