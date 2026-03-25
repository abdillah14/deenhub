import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  BackHandler,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { ZakatCurrencyCode } from "../constants/zakatCurrencies";
import { ZAKAT_CURRENCIES } from "../constants/zakatCurrencies";
import { Screen } from "../components/Screen";
import {
  formatZakatMoney,
  metalValueFromGrams,
  parseMoney,
  weightToGrams,
  zakatFromNet,
} from "../lib/zakat";

/** Radius from FAB pivot — larger = more space along the arc between actions */
const DIAL_R = 112;
/** Semicircle fan (wider angle steps = more gap between adjacent buttons) */
const FAN_ANGLES = [180, 150, 120] as const;
const FAN_TYPES = ["gold", "money", "silver"] as const;
const FAN_ICONS: (keyof typeof Ionicons.glyphMap)[] = ["star-outline", "wallet-outline", "ellipse-outline"];
const DIAL_BOX_W = 232;
const DIAL_BOX_H = 216;

type AssetModal = "money" | "gold" | "silver" | null;

type ZakatScreenResult =
  | {
      kind: "money";
      currency: ZakatCurrencyCode;
      net: number;
      zakat: number;
    }
  | {
      kind: "gold" | "silver";
      currency: ZakatCurrencyCode;
      net: number;
      zakat: number;
      gramsTotal: number;
      unit: "g" | "kg";
      weightInput: number;
      pricePerGram: number;
    };

export function ZakatScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const infoIconColor = scheme === "dark" ? "#94a3b8" : "#1e3a5f";

  const [dialOpen, setDialOpen] = useState(false);
  const [modal, setModal] = useState<AssetModal>(null);
  const [result, setResult] = useState<ZakatScreenResult | null>(null);

  const [moneyCurrency, setMoneyCurrency] = useState<ZakatCurrencyCode>("USD");
  const [moneyCash, setMoneyCash] = useState("");
  const [moneyDebts, setMoneyDebts] = useState("");

  const [goldCurrency, setGoldCurrency] = useState<ZakatCurrencyCode>("USD");
  const [goldWeight, setGoldWeight] = useState("");
  const [goldUnit, setGoldUnit] = useState<"g" | "kg">("g");
  const [goldPricePerGram, setGoldPricePerGram] = useState("");
  const [goldDebts, setGoldDebts] = useState("");

  const [silverCurrency, setSilverCurrency] = useState<ZakatCurrencyCode>("USD");
  const [silverWeight, setSilverWeight] = useState("");
  const [silverUnit, setSilverUnit] = useState<"g" | "kg">("g");
  const [silverPricePerGram, setSilverPricePerGram] = useState("");
  const [silverDebts, setSilverDebts] = useState("");

  const closeSheet = useCallback(() => {
    setModal(null);
    setResult(null);
  }, []);

  const submitMoney = useCallback(() => {
    const c = parseMoney(moneyCash);
    const d = parseMoney(moneyDebts);
    const net = Math.max(0, c - d);
    setResult({ kind: "money", currency: moneyCurrency, net, zakat: zakatFromNet(net) });
  }, [moneyCash, moneyDebts, moneyCurrency]);

  const submitGold = useCallback(() => {
    const w = parseMoney(goldWeight);
    const grams = weightToGrams(w, goldUnit);
    const ppg = parseMoney(goldPricePerGram);
    const d = parseMoney(goldDebts);
    const gross = metalValueFromGrams(grams, ppg);
    const net = Math.max(0, gross - d);
    setResult({
      kind: "gold",
      currency: goldCurrency,
      net,
      zakat: zakatFromNet(net),
      gramsTotal: grams,
      unit: goldUnit,
      weightInput: w,
      pricePerGram: ppg,
    });
  }, [goldWeight, goldUnit, goldPricePerGram, goldDebts, goldCurrency]);

  const submitSilver = useCallback(() => {
    const w = parseMoney(silverWeight);
    const grams = weightToGrams(w, silverUnit);
    const ppg = parseMoney(silverPricePerGram);
    const d = parseMoney(silverDebts);
    const gross = metalValueFromGrams(grams, ppg);
    const net = Math.max(0, gross - d);
    setResult({
      kind: "silver",
      currency: silverCurrency,
      net,
      zakat: zakatFromNet(net),
      gramsTotal: grams,
      unit: silverUnit,
      weightInput: w,
      pricePerGram: ppg,
    });
  }, [silverWeight, silverUnit, silverPricePerGram, silverDebts, silverCurrency]);

  const openAsset = useCallback((type: "money" | "gold" | "silver") => {
    setDialOpen(false);
    setResult(null);
    setModal(type);
  }, []);

  useEffect(() => {
    if (modal == null) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      closeSheet();
      return true;
    });
    return () => sub.remove();
  }, [modal, closeSheet]);

  const fabBottom = Math.max(insets.bottom, 12) + 8;

  const sheetOverlayStyle = {
    position: "absolute" as const,
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    zIndex: 999,
    elevation: 24,
  };

  const showMoneyResult = modal === "money" && result?.kind === "money";
  const showGoldResult = modal === "gold" && result?.kind === "gold";
  const showSilverResult = modal === "silver" && result?.kind === "silver";

  return (
    <Screen edges={["top", "left", "right"]}>
      <View className="flex-1 relative">
        <ScrollView
          className="flex-1 px-5 pt-4"
          contentContainerStyle={{ paddingBottom: fabBottom + 88 }}
          showsVerticalScrollIndicator={false}
        >
          <View className="rounded-3xl bg-primary/10 dark:bg-primary/20 border border-primary/25 px-5 py-6 mb-4">
            <Text className="text-2xl font-bold text-primary dark:text-slate-100 mb-2">{t("zakat.title")}</Text>
            <Text className="text-slate-600 dark:text-slate-300 leading-6 mb-2">{t("zakat.subtitle")}</Text>
            <Text className="text-sm text-slate-500 dark:text-slate-400 leading-5">{t("zakat.heroHint")}</Text>
          </View>

          <View className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 px-4 py-4 mb-4">
            <View className="flex-row items-start gap-2 mb-2">
              <Ionicons name="information-circle-outline" size={22} color={infoIconColor} style={{ marginTop: 1 }} />
              <Text className="text-base font-semibold text-primary dark:text-slate-100 flex-1">{t("zakat.aboutTitle")}</Text>
            </View>
            <Text className="text-sm text-slate-600 dark:text-slate-400 leading-6 pl-8 -mt-1">{t("zakat.aboutBuild")}</Text>
          </View>

          <View className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-600 bg-slate-50/80 dark:bg-slate-900/40 px-4 py-6 mb-4">
            <Text className="text-center text-slate-500 dark:text-slate-400 text-sm leading-5">{t("zakat.noResultYet")}</Text>
          </View>

          <View className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-600 bg-slate-50/80 dark:bg-slate-900/40 px-4 py-6 items-center mb-4">
            <Ionicons name="calculator-outline" size={36} color="#64748b" />
            <Text className="text-center text-slate-600 dark:text-slate-300 mt-2 text-sm font-medium">{t("zakat.tapDial")}</Text>
          </View>

          <Text className="text-sm text-slate-500 dark:text-slate-400 leading-5">{t("zakat.note")}</Text>
        </ScrollView>

        {dialOpen && (
          <Pressable
            className="absolute inset-0 bg-black/35 z-10"
            onPress={() => setDialOpen(false)}
            accessibilityRole="button"
            accessibilityLabel="Close menu"
          />
        )}

        <View
          className="absolute z-20"
          style={{
            right: 20,
            bottom: fabBottom,
            width: DIAL_BOX_W,
            height: DIAL_BOX_H,
          }}
          pointerEvents="box-none"
        >
          {dialOpen &&
            FAN_TYPES.map((type, i) => {
              const rad = (FAN_ANGLES[i] * Math.PI) / 180;
              const tx = Math.cos(rad) * DIAL_R;
              const ty = -Math.sin(rad) * DIAL_R;
              const cx = DIAL_BOX_W - 28;
              const cy = DIAL_BOX_H - 28;
              const left = cx + tx - 24;
              const top = cy + ty - 24;
              const icon = FAN_ICONS[i];
              const label =
                type === "money" ? t("zakat.cash") : type === "gold" ? t("zakat.gold") : t("zakat.silver");
              return (
                <Pressable
                  key={type}
                  onPress={() => openAsset(type)}
                  style={{
                    position: "absolute",
                    width: 48,
                    height: 48,
                    left,
                    top,
                  }}
                  className="rounded-full bg-primary items-center justify-center shadow-lg border-2 border-accent/60 active:opacity-90"
                  accessibilityLabel={label}
                >
                  <Ionicons name={icon} size={22} color="#e8d48b" />
                </Pressable>
              );
            })}

          <Pressable
            onPress={() => setDialOpen((o) => !o)}
            style={{
              position: "absolute",
              right: 0,
              bottom: 0,
              width: 56,
              height: 56,
            }}
            className="rounded-full bg-primary items-center justify-center shadow-xl border-2 border-accent/50 active:opacity-95"
            accessibilityRole="button"
            accessibilityLabel={dialOpen ? "Close" : "Open zakat options"}
          >
            <Ionicons name={dialOpen ? "close" : "add"} size={30} color="#ffffff" />
          </Pressable>
        </View>

        {modal === "money" && (
          <View pointerEvents="box-none" style={sheetOverlayStyle}>
            <Pressable className="flex-1 bg-black/45 justify-end" onPress={closeSheet}>
              <Pressable
                className="rounded-t-3xl bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 max-h-[88%]"
                onPress={(e) => e.stopPropagation()}
              >
                <View className="w-12 h-1 bg-slate-300 dark:bg-slate-600 rounded-full self-center mt-3 mb-2" />
                <ScrollView className="px-6 pb-8" keyboardShouldPersistTaps="handled">
                  {showMoneyResult && result ? (
                    <>
                      <Text className="text-xl font-bold text-primary dark:text-slate-100 mb-4">{t("zakat.resultCard")}</Text>
                      <Text className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">{t("zakat.moneyTitle")}</Text>
                      <View className="rounded-2xl bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 p-4 mb-3">
                        <Text className="text-slate-600 dark:text-slate-400 text-sm mb-1">{t("zakat.netAssets")}</Text>
                        <Text className="text-2xl font-semibold text-primary dark:text-slate-100">
                          {formatZakatMoney(result.net, result.currency)}
                        </Text>
                      </View>
                      <View className="rounded-2xl bg-accent/15 border border-accent/40 p-4 mb-6">
                        <Text className="text-slate-600 dark:text-slate-400 text-sm mb-1">{t("zakat.zakatDue")}</Text>
                        <Text className="text-3xl font-bold text-primary dark:text-accent-muted">
                          {formatZakatMoney(result.zakat, result.currency)}
                        </Text>
                      </View>
                      <Pressable onPress={closeSheet} className="rounded-2xl bg-primary py-3.5 items-center">
                        <Text className="text-white font-semibold">{t("zakat.close")}</Text>
                      </Pressable>
                    </>
                  ) : (
                    <>
                      <Text className="text-xl font-bold text-primary dark:text-slate-100 mb-1">{t("zakat.moneyTitle")}</Text>
                      <Text className="text-sm text-slate-500 dark:text-slate-400 mb-4">{t("zakat.currency")}</Text>

                      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-5" contentContainerStyle={{ gap: 8 }}>
                        {ZAKAT_CURRENCIES.map((c) => {
                          const active = moneyCurrency === c.code;
                          return (
                            <Pressable
                              key={c.code}
                              onPress={() => setMoneyCurrency(c.code)}
                              className={`px-4 py-2.5 rounded-2xl border ${
                                active ? "bg-primary border-primary" : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-600"
                              }`}
                            >
                              <Text className={`font-semibold ${active ? "text-white" : "text-slate-800 dark:text-slate-200"}`}>
                                {c.code}
                              </Text>
                              <Text className={`text-xs mt-0.5 ${active ? "text-white/80" : "text-slate-500"}`} numberOfLines={1}>
                                {t(`zakat.cur.${c.code}`)}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </ScrollView>

                      <Field label={t("zakat.cash")} value={moneyCash} onChangeText={setMoneyCash} />
                      <Field label={t("zakat.debts")} value={moneyDebts} onChangeText={setMoneyDebts} />

                      <Pressable onPress={submitMoney} className="rounded-2xl bg-primary py-3.5 items-center mt-2 mb-3">
                        <Text className="text-white font-semibold">{t("zakat.calculate")}</Text>
                      </Pressable>
                      <Pressable onPress={closeSheet} className="py-2 items-center mb-2">
                        <Text className="text-slate-500 dark:text-slate-400">{t("zakat.close")}</Text>
                      </Pressable>
                      <Text className="text-xs text-slate-500 leading-4">{t("zakat.note")}</Text>
                    </>
                  )}
                </ScrollView>
              </Pressable>
            </Pressable>
          </View>
        )}

        {modal === "gold" && (
          <View pointerEvents="box-none" style={sheetOverlayStyle}>
            <Pressable className="flex-1 bg-black/45 justify-end" onPress={closeSheet}>
              <Pressable
                className="rounded-t-3xl bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 max-h-[90%]"
                onPress={(e) => e.stopPropagation()}
              >
                <View className="w-12 h-1 bg-slate-300 dark:bg-slate-600 rounded-full self-center mt-3 mb-2" />
                <ScrollView className="px-6 pb-8" keyboardShouldPersistTaps="handled">
                  {showGoldResult && result && result.kind === "gold" ? (
                    <>
                      <Text className="text-xl font-bold text-primary dark:text-slate-100 mb-4">{t("zakat.resultCard")}</Text>
                      <Text className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">{t("zakat.goldTitle")}</Text>
                      <Text className="text-sm text-slate-600 dark:text-slate-300 mb-3 leading-5">
                        {t("zakat.metalWeightLine", {
                          weight: String(result.weightInput),
                          unit: result.unit === "kg" ? t("zakat.unitKg") : t("zakat.unitG"),
                          grams: Math.round(result.gramsTotal * 100) / 100,
                        })}
                      </Text>
                      <View className="rounded-2xl bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 p-4 mb-3">
                        <Text className="text-slate-600 dark:text-slate-400 text-sm mb-1">{t("zakat.netAssets")}</Text>
                        <Text className="text-2xl font-semibold text-primary dark:text-slate-100">
                          {formatZakatMoney(result.net, result.currency)}
                        </Text>
                      </View>
                      <View className="rounded-2xl bg-accent/15 border border-accent/40 p-4 mb-6">
                        <Text className="text-slate-600 dark:text-slate-400 text-sm mb-1">{t("zakat.zakatDue")}</Text>
                        <Text className="text-3xl font-bold text-primary dark:text-accent-muted">
                          {formatZakatMoney(result.zakat, result.currency)}
                        </Text>
                      </View>
                      <Pressable onPress={closeSheet} className="rounded-2xl bg-primary py-3.5 items-center">
                        <Text className="text-white font-semibold">{t("zakat.close")}</Text>
                      </Pressable>
                    </>
                  ) : (
                    <>
                      <Text className="text-xl font-bold text-primary dark:text-slate-100 mb-1">{t("zakat.goldTitle")}</Text>
                      <Text className="text-sm text-slate-500 dark:text-slate-400 mb-4">{t("zakat.metalValueHint")}</Text>

                      <Text className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">{t("zakat.currency")}</Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4" contentContainerStyle={{ gap: 8 }}>
                        {ZAKAT_CURRENCIES.map((c) => {
                          const active = goldCurrency === c.code;
                          return (
                            <Pressable
                              key={c.code}
                              onPress={() => setGoldCurrency(c.code)}
                              className={`px-3 py-2 rounded-xl border ${
                                active ? "bg-primary border-primary" : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-600"
                              }`}
                            >
                              <Text className={`text-sm font-semibold ${active ? "text-white" : "text-slate-800 dark:text-slate-200"}`}>
                                {c.code}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </ScrollView>

                      <Text className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">{t("zakat.weight")}</Text>
                      <View className="flex-row gap-2 mb-3">
                        <Pressable
                          onPress={() => setGoldUnit("g")}
                          className={`flex-1 py-2.5 rounded-xl border items-center ${goldUnit === "g" ? "bg-primary border-primary" : "border-slate-200 dark:border-slate-600"}`}
                        >
                          <Text className={`font-semibold ${goldUnit === "g" ? "text-white" : "text-slate-700 dark:text-slate-200"}`}>
                            {t("zakat.unitG")}
                          </Text>
                        </Pressable>
                        <Pressable
                          onPress={() => setGoldUnit("kg")}
                          className={`flex-1 py-2.5 rounded-xl border items-center ${goldUnit === "kg" ? "bg-primary border-primary" : "border-slate-200 dark:border-slate-600"}`}
                        >
                          <Text className={`font-semibold ${goldUnit === "kg" ? "text-white" : "text-slate-700 dark:text-slate-200"}`}>
                            {t("zakat.unitKg")}
                          </Text>
                        </Pressable>
                      </View>
                      <Field label={t("zakat.weight")} value={goldWeight} onChangeText={setGoldWeight} />
                      <Field label={t("zakat.pricePerGram")} value={goldPricePerGram} onChangeText={setGoldPricePerGram} />
                      <Field label={t("zakat.debts")} value={goldDebts} onChangeText={setGoldDebts} />

                      <Pressable onPress={submitGold} className="rounded-2xl bg-primary py-3.5 items-center mt-2 mb-3">
                        <Text className="text-white font-semibold">{t("zakat.calculate")}</Text>
                      </Pressable>
                      <Pressable onPress={closeSheet} className="py-2 items-center mb-2">
                        <Text className="text-slate-500 dark:text-slate-400">{t("zakat.close")}</Text>
                      </Pressable>
                      <Text className="text-xs text-slate-500 leading-4">{t("zakat.note")}</Text>
                    </>
                  )}
                </ScrollView>
              </Pressable>
            </Pressable>
          </View>
        )}

        {modal === "silver" && (
          <View pointerEvents="box-none" style={sheetOverlayStyle}>
            <Pressable className="flex-1 bg-black/45 justify-end" onPress={closeSheet}>
              <Pressable
                className="rounded-t-3xl bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 max-h-[90%]"
                onPress={(e) => e.stopPropagation()}
              >
                <View className="w-12 h-1 bg-slate-300 dark:bg-slate-600 rounded-full self-center mt-3 mb-2" />
                <ScrollView className="px-6 pb-8" keyboardShouldPersistTaps="handled">
                  {showSilverResult && result && result.kind === "silver" ? (
                    <>
                      <Text className="text-xl font-bold text-primary dark:text-slate-100 mb-4">{t("zakat.resultCard")}</Text>
                      <Text className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">{t("zakat.silverTitle")}</Text>
                      <Text className="text-sm text-slate-600 dark:text-slate-300 mb-3 leading-5">
                        {t("zakat.metalWeightLine", {
                          weight: String(result.weightInput),
                          unit: result.unit === "kg" ? t("zakat.unitKg") : t("zakat.unitG"),
                          grams: Math.round(result.gramsTotal * 100) / 100,
                        })}
                      </Text>
                      <View className="rounded-2xl bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 p-4 mb-3">
                        <Text className="text-slate-600 dark:text-slate-400 text-sm mb-1">{t("zakat.netAssets")}</Text>
                        <Text className="text-2xl font-semibold text-primary dark:text-slate-100">
                          {formatZakatMoney(result.net, result.currency)}
                        </Text>
                      </View>
                      <View className="rounded-2xl bg-accent/15 border border-accent/40 p-4 mb-6">
                        <Text className="text-slate-600 dark:text-slate-400 text-sm mb-1">{t("zakat.zakatDue")}</Text>
                        <Text className="text-3xl font-bold text-primary dark:text-accent-muted">
                          {formatZakatMoney(result.zakat, result.currency)}
                        </Text>
                      </View>
                      <Pressable onPress={closeSheet} className="rounded-2xl bg-primary py-3.5 items-center">
                        <Text className="text-white font-semibold">{t("zakat.close")}</Text>
                      </Pressable>
                    </>
                  ) : (
                    <>
                      <Text className="text-xl font-bold text-primary dark:text-slate-100 mb-1">{t("zakat.silverTitle")}</Text>
                      <Text className="text-sm text-slate-500 dark:text-slate-400 mb-4">{t("zakat.metalValueHint")}</Text>

                      <Text className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">{t("zakat.currency")}</Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4" contentContainerStyle={{ gap: 8 }}>
                        {ZAKAT_CURRENCIES.map((c) => {
                          const active = silverCurrency === c.code;
                          return (
                            <Pressable
                              key={c.code}
                              onPress={() => setSilverCurrency(c.code)}
                              className={`px-3 py-2 rounded-xl border ${
                                active ? "bg-primary border-primary" : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-600"
                              }`}
                            >
                              <Text className={`text-sm font-semibold ${active ? "text-white" : "text-slate-800 dark:text-slate-200"}`}>
                                {c.code}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </ScrollView>

                      <Text className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">{t("zakat.weight")}</Text>
                      <View className="flex-row gap-2 mb-3">
                        <Pressable
                          onPress={() => setSilverUnit("g")}
                          className={`flex-1 py-2.5 rounded-xl border items-center ${silverUnit === "g" ? "bg-primary border-primary" : "border-slate-200 dark:border-slate-600"}`}
                        >
                          <Text className={`font-semibold ${silverUnit === "g" ? "text-white" : "text-slate-700 dark:text-slate-200"}`}>
                            {t("zakat.unitG")}
                          </Text>
                        </Pressable>
                        <Pressable
                          onPress={() => setSilverUnit("kg")}
                          className={`flex-1 py-2.5 rounded-xl border items-center ${silverUnit === "kg" ? "bg-primary border-primary" : "border-slate-200 dark:border-slate-600"}`}
                        >
                          <Text className={`font-semibold ${silverUnit === "kg" ? "text-white" : "text-slate-700 dark:text-slate-200"}`}>
                            {t("zakat.unitKg")}
                          </Text>
                        </Pressable>
                      </View>
                      <Field label={t("zakat.weight")} value={silverWeight} onChangeText={setSilverWeight} />
                      <Field label={t("zakat.pricePerGram")} value={silverPricePerGram} onChangeText={setSilverPricePerGram} />
                      <Field label={t("zakat.debts")} value={silverDebts} onChangeText={setSilverDebts} />

                      <Pressable onPress={submitSilver} className="rounded-2xl bg-primary py-3.5 items-center mt-2 mb-3">
                        <Text className="text-white font-semibold">{t("zakat.calculate")}</Text>
                      </Pressable>
                      <Pressable onPress={closeSheet} className="py-2 items-center mb-2">
                        <Text className="text-slate-500 dark:text-slate-400">{t("zakat.close")}</Text>
                      </Pressable>
                      <Text className="text-xs text-slate-500 leading-4">{t("zakat.note")}</Text>
                    </>
                  )}
                </ScrollView>
              </Pressable>
            </Pressable>
          </View>
        )}
      </View>
    </Screen>
  );
}

function Field({
  label,
  value,
  onChangeText,
}: {
  label: string;
  value: string;
  onChangeText: (s: string) => void;
}) {
  return (
    <View className="mb-4">
      <Text className="text-slate-700 dark:text-slate-200 mb-2 font-medium">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        keyboardType="decimal-pad"
        placeholder="0"
        placeholderTextColor="#94a3b8"
        className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3.5 text-lg text-slate-900 dark:text-slate-100"
      />
    </View>
  );
}
