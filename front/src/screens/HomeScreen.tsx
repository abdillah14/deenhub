import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
  useColorScheme,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { PrayerTimeRow } from "../components/PrayerTimeRow";
import { Screen } from "../components/Screen";
import type { PrayerKey } from "../lib/prayerTimes";
import {
  getCountdownParts,
  getMockPrayerTimes,
  getNextPrayer,
  isPrayerTimePast,
} from "../lib/prayerTimes";
import { formatHijri } from "../lib/hijriDate";
import { useAppStore } from "../store/appStore";
import type { ThemePreference } from "../store/appStore";
import type { AppLanguage } from "../i18n";
import type { RootStackParamList } from "../navigation/RootNavigator";

// ─── Prayer subtitle labels ───────────────────────────────────────────────────
const PRAYER_SUBTITLES: Record<PrayerKey, string> = {
  fajr: "Dusk",
  sunrise: "Sun Ascent",
  dhuhr: "Midday",
  asr: "Afternoon",
  maghrib: "Sunset",
  isha: "Night",
};

// ─── Circular countdown ring (pure RN) ───────────────────────────────────────
const RING = 80;
const BORDER = 5;

function CountdownRing({ pct, isDark }: { pct: number; isDark: boolean }) {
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

// ─── Daily verse data ─────────────────────────────────────────────────────────
const DAILY_VERSE = {
  ref: "Al-Baqarah 2:153",
  text: '"O you who have believed, seek help through patience and prayer. Indeed, Allah is with the patient."',
};

function localeForLang(lang: string) {
  if (lang === "sw") return "sw-TZ";
  if (lang === "fr") return "fr-FR";
  return "en-GB";
}

// ─── HomeScreen ───────────────────────────────────────────────────────────────
export function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { t } = useTranslation();
  const language = useAppStore((s) => s.language);
  const themePref = useAppStore((s) => s.themePreference);
  const scheme = useColorScheme();
  const setLanguage = useAppStore((s) => s.setLanguage);
  const setThemePreference = useAppStore((s) => s.setThemePreference);
  const isDark = themePref === "system" ? scheme === "dark" : themePref === "dark";

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const tickRef = useRef(0);
  const [locationLabel, setLocationLabel] = useState<string | null>(null);
  const [locationLoading, setLocationLoading] = useState(true);

  // ── Fetch current location + reverse geocode ──────────────────────────────
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (cancelled) return;
        if (status !== "granted") {
          setLocationLoading(false);
          return;
        }
        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (cancelled) return;
        const [place] = await Location.reverseGeocodeAsync({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
        if (cancelled) return;
        if (place) {
          const parts = [place.city ?? place.district, place.country]
            .filter(Boolean)
            .join(", ");
          setLocationLabel(parts || null);
        }
      } catch {
        // silently fall back to no label
      } finally {
        if (!cancelled) setLocationLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const slots = useMemo(() => getMockPrayerTimes(), []);
  const next = useMemo(() => getNextPrayer(slots, now), [slots, now]);

  useEffect(() => {
    const id = setInterval(() => {
      tickRef.current += 1;
      setNow(new Date());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const countdownMs = next ? Math.max(0, next.at.getTime() - now.getTime()) : 0;
  const { h, m, s } = getCountdownParts(countdownMs);
  const pad = (n: number) => String(n).padStart(2, "0");
  const countdownStr = `${pad(h)} : ${pad(m)} : ${pad(s)}`;

  // Progress: fraction of time elapsed since previous prayer
  const nextKey = next?.slot.key;
  const nextIdx = slots.findIndex((sl) => sl.key === nextKey);
  const prevSlot = nextIdx > 0 ? slots[nextIdx - 1] : null;
  let ringPct = 0;
  if (next && prevSlot) {
    const prevTime = new Date(now);
    const [ph, pm] = prevSlot.time.split(":").map(Number);
    prevTime.setHours(ph, pm, 0, 0);
    const total = next.at.getTime() - prevTime.getTime();
    const elapsed = now.getTime() - prevTime.getTime();
    ringPct = total > 0 ? Math.round((elapsed / total) * 100) : 0;
  }

  const gregorianLabel = now.toLocaleDateString(localeForLang(language), {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const hijriLabel = formatHijri(now);

  return (
    <Screen edges={["left", "right"]} showHeader onLanguagePress={() => setSettingsOpen(true)} onCalendarPress={() => navigation.navigate("HijriCalendar")}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5 py-5">
          {/* ── Greeting + date ── */}
          <View className="flex-row items-start justify-between mb-5">
            <View className="flex-1 pr-3">
              <View className="flex-row items-center gap-1 mb-1">
                <Ionicons name="location" size={13} color="#15803d" />
                {locationLoading ? (
                  <Text className="text-[12px] text-slate-400 dark:text-slate-500 font-medium">
                    Locating…
                  </Text>
                ) : locationLabel ? (
                  <Text className="text-[12px] text-green-700 dark:text-green-400 font-medium" numberOfLines={1}>
                    {locationLabel}
                  </Text>
                ) : (
                  <Text className="text-[12px] text-slate-400 dark:text-slate-500 font-medium">
                    Location unavailable
                  </Text>
                )}
              </View>
              <Text className="text-[28px] font-bold text-slate-900 dark:text-slate-50 leading-tight">
                As-Salamu{"\n"}Alaykum
              </Text>
            </View>
            <View className="items-end pt-1">
              <Text className="text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                {gregorianLabel}
              </Text>
              <Text className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 text-right">
                {hijriLabel}
              </Text>
            </View>
          </View>

          {/* ── Next Prayer card ── */}
          <View className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-5 py-5 mb-4"
            style={{ shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 }}>
            <Text className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-400 dark:text-slate-500 mb-2">
              {t("home.nextPrayer")}
            </Text>
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-[28px] font-bold text-green-700 dark:text-green-400 leading-tight">
                  {next ? t(`prayer.${next.slot.key}`) : "—"}
                </Text>
                <View className="flex-row items-center gap-1.5 mt-2">
                  <View className="h-2 w-2 rounded-full bg-green-500" />
                  <Text className="text-[18px] font-bold text-slate-800 dark:text-slate-100 tabular-nums tracking-wide">
                    {countdownStr}
                  </Text>
                </View>
              </View>
              {/* Ring with bell icon */}
              <View style={{ width: RING, height: RING, alignItems: "center", justifyContent: "center" }}>
                <CountdownRing pct={ringPct} isDark={isDark} />
                <View className="rounded-full bg-white dark:bg-slate-900 items-center justify-center border border-green-200 dark:border-green-800"
                  style={{ width: RING - BORDER * 3, height: RING - BORDER * 3 }}>
                  <Ionicons name="notifications-outline" size={26} color="#15803d" />
                </View>
              </View>
            </View>
          </View>

          {/* ── Prayer list ── */}
          <View className="rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 mb-4"
            style={{ shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 }}>
            {slots.map((sl, idx) => {
              const isNext = nextKey === sl.key;
              const isPast = isPrayerTimePast(sl, now);
              return (
                <PrayerTimeRow
                  key={sl.key}
                  prayerKey={sl.key}
                  name={t(`prayer.${sl.key}`)}
                  subtitle={PRAYER_SUBTITLES[sl.key]}
                  time={sl.time}
                  isNext={isNext}
                  isPast={isPast}
                  isLast={idx === slots.length - 1}
                />
              );
            })}
          </View>

          {/* ── Daily Verse card ── */}
          <View className="rounded-2xl bg-green-700 dark:bg-green-800 px-5 py-5">
            <Text className="text-[10px] font-bold uppercase tracking-[0.2em] text-green-200 mb-1">
              Daily Verse • {DAILY_VERSE.ref}
            </Text>
            <Text className="text-[14px] text-white leading-6 italic font-medium">
              {DAILY_VERSE.text}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* ── Settings modal ── */}
      <Modal visible={settingsOpen} animationType="slide" transparent>
        <Pressable className="flex-1 bg-black/40 justify-end" onPress={() => setSettingsOpen(false)}>
          <Pressable
            className="rounded-t-3xl bg-white dark:bg-slate-900 px-6 pt-6 pb-10"
            onPress={(e) => e.stopPropagation()}
          >
            <Text className="text-xl font-bold text-primary dark:text-slate-100 mb-4">{t("home.settings")}</Text>
            <Text className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-2">{t("home.language")}</Text>
            <View className="flex-row flex-wrap gap-2 mb-6">
              {([
                { code: "en", labelKey: "language.english" },
                { code: "sw", labelKey: "language.swahili" },
                { code: "fr", labelKey: "language.french" },
              ] as { code: AppLanguage; labelKey: string }[]).map(({ code, labelKey }) => (
                <Pressable
                  key={code}
                  onPress={() => void setLanguage(code)}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2"
                >
                  <Text className="text-slate-800 dark:text-slate-200">{t(labelKey)}</Text>
                </Pressable>
              ))}
            </View>
            <Text className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-2">{t("home.theme")}</Text>
            <View className="flex-row flex-wrap gap-2">
              {(["light", "dark", "system"] as ThemePreference[]).map((th) => (
                <Pressable
                  key={th}
                  onPress={() => void setThemePreference(th)}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2"
                >
                  <Text className="text-slate-800 dark:text-slate-200">
                    {th === "light" ? t("home.themeLight") : th === "dark" ? t("home.themeDark") : t("home.themeSystem")}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </Screen>
  );
}
