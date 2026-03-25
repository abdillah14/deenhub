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

import { Screen } from "../components/Screen";
import type { ZakatCurrencyCode } from "../constants/zakatCurrencies";
import { ZAKAT_CURRENCIES } from "../constants/zakatCurrencies";
import { formatZakatMoney } from "../lib/zakat";
import {
  calculateFatherDeceased,
  calculateMotherDeceased,
  type MirathComputed,
} from "../lib/mirath";

/** Radius from FAB pivot — larger = more space along the arc between actions */
const DIAL_R = 112;
/** Semicircle fan to the left of the FAB (degrees apart ≈ wider = more gap between buttons) */
const FAN_ANGLES = [180, 147] as const;
const DIAL_BOX_W = 212;
const DIAL_BOX_H = 196;

type MirathSheetResult = { data: MirathComputed; currency: ZakatCurrencyCode };

function MirathCurrencyStrip({
  value,
  onChange,
}: {
  value: ZakatCurrencyCode;
  onChange: (c: ZakatCurrencyCode) => void;
}) {
  const { t } = useTranslation();
  return (
    <>
      <Text className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">{t("zakat.currency")}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4" contentContainerStyle={{ gap: 8 }}>
        {ZAKAT_CURRENCIES.map((c) => {
          const active = value === c.code;
          return (
            <Pressable
              key={c.code}
              onPress={() => onChange(c.code)}
              className={`px-3 py-2 rounded-xl border ${
                active ? "bg-primary border-primary" : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-600"
              }`}
            >
              <Text className={`text-sm font-semibold ${active ? "text-white" : "text-slate-800 dark:text-slate-200"}`}>
                {c.code}
              </Text>
              <Text className={`text-xs mt-0.5 ${active ? "text-white/80" : "text-slate-500"}`} numberOfLines={1}>
                {t(`zakat.cur.${c.code}`)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </>
  );
}

function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
}) {
  return (
    <View className="mb-4">
      <Text className="text-slate-700 dark:text-slate-200 mb-2 font-medium">{label}</Text>
      <View className="flex-row items-center gap-3">
        <Pressable
          onPress={() => onChange(Math.max(min, value - 1))}
          className="h-11 w-11 rounded-2xl border border-slate-200 dark:border-slate-600 bg-slate-100 dark:bg-slate-800 items-center justify-center active:opacity-80"
          accessibilityRole="button"
        >
          <Ionicons name="remove" size={22} color="#64748b" />
        </Pressable>
        <Text className="text-xl font-bold text-primary dark:text-slate-100 min-w-[40px] text-center">{value}</Text>
        <Pressable
          onPress={() => onChange(Math.min(max, value + 1))}
          className="h-11 w-11 rounded-2xl border border-slate-200 dark:border-slate-600 bg-slate-100 dark:bg-slate-800 items-center justify-center active:opacity-80"
          accessibilityRole="button"
        >
          <Ionicons name="add" size={22} color="#64748b" />
        </Pressable>
      </View>
    </View>
  );
}

export function MirathScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const infoIconColor = scheme === "dark" ? "#94a3b8" : "#1e3a5f";

  const [dialOpen, setDialOpen] = useState(false);
  const [modal, setModal] = useState<"father" | "mother" | null>(null);
  const [result, setResult] = useState<MirathSheetResult | null>(null);

  const [currencyFather, setCurrencyFather] = useState<ZakatCurrencyCode>("USD");
  const [currencyMother, setCurrencyMother] = useState<ZakatCurrencyCode>("USD");

  const [estateFather, setEstateFather] = useState("");
  const [wives, setWives] = useState(1);
  const [sonsF, setSonsF] = useState(0);
  const [daughtersF, setDaughtersF] = useState(0);

  const [estateMother, setEstateMother] = useState("");
  const [sonsM, setSonsM] = useState(0);
  const [daughtersM, setDaughtersM] = useState(0);

  const fabBottom = Math.max(insets.bottom, 12) + 8;

  const closeSheet = useCallback(() => {
    setModal(null);
    setResult(null);
  }, []);

  const openCase = useCallback((c: "father" | "mother") => {
    setDialOpen(false);
    setResult(null);
    setModal(c);
  }, []);

  useEffect(() => {
    if (modal == null) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      closeSheet();
      return true;
    });
    return () => sub.remove();
  }, [modal, closeSheet]);

  const sheetOverlayStyle = {
    position: "absolute" as const,
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    zIndex: 999,
    elevation: 24,
  };

  const submitFather = useCallback(() => {
    const E = parseFloat(estateFather.replace(/,/g, ""));
    const res = calculateFatherDeceased(Number.isFinite(E) ? E : 0, wives, sonsF, daughtersF);
    if (res.valid) setResult({ data: res.data, currency: currencyFather });
  }, [estateFather, wives, sonsF, daughtersF, currencyFather]);

  const submitMother = useCallback(() => {
    const E = parseFloat(estateMother.replace(/,/g, ""));
    const res = calculateMotherDeceased(Number.isFinite(E) ? E : 0, sonsM, daughtersM);
    if (res.valid) setResult({ data: res.data, currency: currencyMother });
  }, [estateMother, sonsM, daughtersM, currencyMother]);

  const fatherParsed = calculateFatherDeceased(
    parseFloat(estateFather.replace(/,/g, "")) || 0,
    wives,
    sonsF,
    daughtersF,
  );
  const motherParsed = calculateMotherDeceased(parseFloat(estateMother.replace(/,/g, "")) || 0, sonsM, daughtersM);

  return (
    <Screen edges={["top", "left", "right"]}>
      <View className="flex-1 relative">
        <ScrollView
          className="flex-1 px-5 pt-4"
          contentContainerStyle={{ paddingBottom: fabBottom + 96 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="rounded-3xl bg-primary/10 dark:bg-primary/20 border border-primary/25 px-5 py-6 mb-4">
            <Text className="text-2xl font-bold text-primary dark:text-slate-100 mb-2">{t("mirath.title")}</Text>
            <Text className="text-slate-600 dark:text-slate-300 leading-6">{t("mirath.subtitle")}</Text>
          </View>

          <View className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 px-4 py-4 mb-4">
            <View className="flex-row items-start gap-2 mb-2">
              <Ionicons name="information-circle-outline" size={22} color={infoIconColor} style={{ marginTop: 1 }} />
              <Text className="text-base font-semibold text-primary dark:text-slate-100 flex-1">{t("mirath.aboutTitle")}</Text>
            </View>
            <Text className="text-sm text-slate-600 dark:text-slate-400 leading-6 pl-8 -mt-1">{t("mirath.aboutBuild")}</Text>
          </View>

          <View className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-600 bg-slate-50/80 dark:bg-slate-900/40 px-4 py-8 mb-4">
            <Text className="text-center text-slate-500 dark:text-slate-400 text-sm leading-5">{t("mirath.noResultYet")}</Text>
          </View>

          <View className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-600 bg-slate-50/80 dark:bg-slate-900/40 px-4 py-6 items-center mb-4">
            <Ionicons name="pie-chart-outline" size={36} color="#64748b" />
            <Text className="text-center text-slate-600 dark:text-slate-300 mt-2 text-sm font-medium">{t("mirath.tapDial")}</Text>
          </View>

          <Text className="text-sm text-slate-500 dark:text-slate-400 leading-5">{t("mirath.warning")}</Text>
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
            (["father", "mother"] as const).map((c, i) => {
              const rad = (FAN_ANGLES[i] * Math.PI) / 180;
              const tx = Math.cos(rad) * DIAL_R;
              const ty = -Math.sin(rad) * DIAL_R;
              const cx = DIAL_BOX_W - 28;
              const cy = DIAL_BOX_H - 28;
              const left = cx + tx - 24;
              const top = cy + ty - 24;
              const label = c === "father" ? t("mirath.deceasedFather") : t("mirath.deceasedMother");
              const icon = c === "father" ? "man-outline" : "woman-outline";
              return (
                <Pressable
                  key={c}
                  onPress={() => openCase(c)}
                  style={{ position: "absolute", width: 48, height: 48, left, top }}
                  className="rounded-full bg-primary items-center justify-center shadow-lg border-2 border-accent/60 active:opacity-90"
                  accessibilityLabel={label}
                >
                  <Ionicons name={icon as keyof typeof Ionicons.glyphMap} size={22} color="#e8d48b" />
                </Pressable>
              );
            })}

          <Pressable
            onPress={() => setDialOpen((o) => !o)}
            style={{ position: "absolute", right: 0, bottom: 0, width: 56, height: 56 }}
            className="rounded-full bg-primary items-center justify-center shadow-xl border-2 border-accent/50 active:opacity-95"
            accessibilityRole="button"
            accessibilityLabel={dialOpen ? "Close" : t("mirath.openDial")}
          >
            <Ionicons name={dialOpen ? "close" : "add"} size={30} color="#ffffff" />
          </Pressable>
        </View>

        {modal === "father" && (
          <View pointerEvents="box-none" style={sheetOverlayStyle}>
            <Pressable className="flex-1 bg-black/45 justify-end" onPress={closeSheet}>
              <Pressable
                className="rounded-t-3xl bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 max-h-[90%]"
                onPress={(e) => e.stopPropagation()}
              >
                <View className="w-12 h-1 bg-slate-300 dark:bg-slate-600 rounded-full self-center mt-3 mb-2" />
                <ScrollView className="px-6 pb-8" keyboardShouldPersistTaps="handled">
                  {result?.data.case === "father" ? (
                    <>
                      <Text className="text-xl font-bold text-primary dark:text-slate-100 mb-4">{t("mirath.resultCard")}</Text>
                      <MirathResultContent result={result.data} currency={result.currency} />
                      <Pressable onPress={closeSheet} className="rounded-2xl bg-primary py-3.5 items-center mt-2">
                        <Text className="text-white font-semibold">{t("mirath.close")}</Text>
                      </Pressable>
                    </>
                  ) : (
                    <>
                      <Text className="text-xl font-bold text-primary dark:text-slate-100 mb-1">{t("mirath.modalFatherTitle")}</Text>
                      <Text className="text-sm text-slate-500 dark:text-slate-400 mb-4">{t("mirath.modalFatherSubtitle")}</Text>

                      <MirathCurrencyStrip value={currencyFather} onChange={setCurrencyFather} />

                      <Field label={t("mirath.estate")} value={estateFather} onChangeText={setEstateFather} />
                      <Stepper label={t("mirath.wives")} value={wives} min={0} max={4} onChange={setWives} />
                      <Stepper label={t("mirath.sons")} value={sonsF} min={0} max={30} onChange={setSonsF} />
                      <Stepper label={t("mirath.daughters")} value={daughtersF} min={0} max={30} onChange={setDaughtersF} />

                      {!fatherParsed.valid && fatherParsed.message && (
                        <View className="rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 p-3 mb-3">
                          <Text className="text-red-800 dark:text-red-200 text-sm">{t(`mirath.${fatherParsed.message}`)}</Text>
                        </View>
                      )}

                      <Pressable onPress={submitFather} className="rounded-2xl bg-primary py-3.5 items-center mt-1 mb-2">
                        <Text className="text-white font-semibold">{t("mirath.calculate")}</Text>
                      </Pressable>
                      <Pressable onPress={closeSheet} className="py-2 items-center mb-2">
                        <Text className="text-slate-500 dark:text-slate-400">{t("mirath.close")}</Text>
                      </Pressable>
                    </>
                  )}
                </ScrollView>
              </Pressable>
            </Pressable>
          </View>
        )}

        {modal === "mother" && (
          <View pointerEvents="box-none" style={sheetOverlayStyle}>
            <Pressable className="flex-1 bg-black/45 justify-end" onPress={closeSheet}>
              <Pressable
                className="rounded-t-3xl bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 max-h-[90%]"
                onPress={(e) => e.stopPropagation()}
              >
                <View className="w-12 h-1 bg-slate-300 dark:bg-slate-600 rounded-full self-center mt-3 mb-2" />
                <ScrollView className="px-6 pb-8" keyboardShouldPersistTaps="handled">
                  {result?.data.case === "mother" ? (
                    <>
                      <Text className="text-xl font-bold text-primary dark:text-slate-100 mb-4">{t("mirath.resultCard")}</Text>
                      <MirathResultContent result={result.data} currency={result.currency} />
                      <Pressable onPress={closeSheet} className="rounded-2xl bg-primary py-3.5 items-center mt-2">
                        <Text className="text-white font-semibold">{t("mirath.close")}</Text>
                      </Pressable>
                    </>
                  ) : (
                    <>
                      <Text className="text-xl font-bold text-primary dark:text-slate-100 mb-1">{t("mirath.modalMotherTitle")}</Text>
                      <Text className="text-sm text-slate-500 dark:text-slate-400 mb-4">{t("mirath.modalMotherSubtitle")}</Text>

                      <MirathCurrencyStrip value={currencyMother} onChange={setCurrencyMother} />

                      <Field label={t("mirath.estate")} value={estateMother} onChangeText={setEstateMother} />
                      <Stepper label={t("mirath.sons")} value={sonsM} min={0} max={30} onChange={setSonsM} />
                      <Stepper label={t("mirath.daughters")} value={daughtersM} min={0} max={30} onChange={setDaughtersM} />

                      {!motherParsed.valid && motherParsed.message && (
                        <View className="rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 p-3 mb-3">
                          <Text className="text-red-800 dark:text-red-200 text-sm">{t(`mirath.${motherParsed.message}`)}</Text>
                        </View>
                      )}

                      <Pressable onPress={submitMother} className="rounded-2xl bg-primary py-3.5 items-center mt-1 mb-2">
                        <Text className="text-white font-semibold">{t("mirath.calculate")}</Text>
                      </Pressable>
                      <Pressable onPress={closeSheet} className="py-2 items-center mb-2">
                        <Text className="text-slate-500 dark:text-slate-400">{t("mirath.close")}</Text>
                      </Pressable>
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

function MirathResultContent({ result, currency }: { result: MirathComputed; currency: ZakatCurrencyCode }) {
  const { t } = useTranslation();
  const money = (n: number) => formatZakatMoney(n, currency);
  return (
    <View className="gap-3">
      <Text className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {result.case === "father" ? t("mirath.caseFather") : t("mirath.caseMother")}
      </Text>
      <View className="rounded-2xl bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 p-4">
        <Text className="text-slate-500 dark:text-slate-400 text-sm">{t("mirath.estate")}</Text>
        <Text className="text-2xl font-semibold text-primary dark:text-slate-100">{money(result.estate)}</Text>
      </View>

      {result.case === "father" && (
        <>
          {result.wives > 0 && (
            <>
              <Text className="text-sm text-slate-600 dark:text-slate-300 leading-5">
                {result.hasChildren ? t("mirath.fatherWifeRuleEighth") : t("mirath.fatherWifeRuleQuarter")}
              </Text>
              <Row label={t("mirath.wivesPool", { frac: result.wifePoolFraction })} value={money(result.wivesTotalShare)} />
              <Row label={t("mirath.perWife")} value={money(result.perWife)} />
            </>
          )}
          {result.wives === 0 && result.hasChildren && (
            <Text className="text-sm text-slate-600 dark:text-slate-300">{t("mirath.noWivesAllChildren")}</Text>
          )}
          {result.hasChildren && (
            <>
              <Text className="text-sm font-semibold text-primary dark:text-slate-200 mt-1">{t("mirath.childrenBlock")}</Text>
              <Text className="text-xs text-slate-500 dark:text-slate-400 leading-5">
                {t("mirath.sonDoubleDaughter", { units: result.childUnits })}
              </Text>
              <Row label={t("mirath.remainderToChildren")} value={money(result.toChildren)} />
              {result.sons > 0 && <Row label={t("mirath.perSon")} value={money(result.perSon)} />}
              {result.daughters > 0 && <Row label={t("mirath.perDaughter")} value={money(result.perDaughter)} />}
            </>
          )}
          {!result.hasChildren && (
            <>
              <Text className="text-sm font-semibold text-primary dark:text-slate-200 mt-1">{t("mirath.siblingsBlock")}</Text>
              <Row label={t("mirath.remainderToSiblings")} value={money(result.toSiblings)} />
            </>
          )}
        </>
      )}

      {result.case === "mother" && (
        <>
          <Text className="text-sm text-slate-600 dark:text-slate-300 leading-5">
            {result.hasChildren ? t("mirath.motherHusbandQuarter") : t("mirath.motherHusbandHalf")}
          </Text>
          <Row label={t("mirath.husbandShareFrac", { frac: result.husbandFraction })} value={money(result.husbandShare)} />
          {result.hasChildren && (
            <>
              <Text className="text-sm font-semibold text-primary dark:text-slate-200 mt-1">{t("mirath.childrenBlock")}</Text>
              <Text className="text-xs text-slate-500 dark:text-slate-400 leading-5">
                {t("mirath.sonDoubleDaughter", { units: result.childUnits })}
              </Text>
              <Row label={t("mirath.remainderToChildren")} value={money(result.toChildren)} />
              {result.sons > 0 && <Row label={t("mirath.perSon")} value={money(result.perSon)} />}
              {result.daughters > 0 && <Row label={t("mirath.perDaughter")} value={money(result.perDaughter)} />}
            </>
          )}
          {!result.hasChildren && (
            <>
              <Text className="text-sm font-semibold text-primary dark:text-slate-200 mt-1">{t("mirath.siblingsBlock")}</Text>
              <Row label={t("mirath.remainderToSiblings")} value={money(result.toSiblings)} />
            </>
          )}
        </>
      )}
    </View>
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
        className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-slate-900 dark:text-slate-100 text-lg"
      />
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between items-center py-1 border-b border-slate-100 dark:border-slate-700/80">
      <Text className="text-slate-600 dark:text-slate-300 flex-1 pr-2">{label}</Text>
      <Text className="font-semibold text-primary dark:text-slate-100">{value}</Text>
    </View>
  );
}
