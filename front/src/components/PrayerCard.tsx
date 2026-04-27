import { Ionicons } from "@expo/vector-icons";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableNativeFeedback,
  View,
  useColorScheme,
} from "react-native";
import type { PrayerName, PrayerStatus } from "../store/prayerStore";
import { isPrayerPast } from "../store/prayerStore";
import { useAppStore } from "../store/appStore";

export const PRAYER_ICONS: Record<PrayerName, keyof typeof Ionicons.glyphMap> = {
  fajr:    "partly-sunny-outline",
  dhuhr:   "sunny-outline",
  asr:     "sunny-outline",
  maghrib: "cloudy-night-outline",
  isha:    "moon-outline",
};

export function to12h(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}

type Props = {
  prayer: PrayerName;
  entry: { status: PrayerStatus; timestamp?: string };
  onMark: (status: PrayerStatus) => void;
  date?: string;
  time?: string;   // HH:mm from getMockPrayerTimes()
  now?: Date;      // shared clock tick from TodayScreen
};

// ─── Tap button ───────────────────────────────────────────────────────────────
// Uses TouchableNativeFeedback on Android for zero-latency ripple,
// Pressable on iOS. Both are synchronous — no JS bridge delay.
function TapButton({
  onPress,
  disabled,
  style,
  children,
}: {
  onPress: () => void;
  disabled?: boolean;
  style: object;
  children: React.ReactNode;
}) {
  if (Platform.OS === "android") {
    return (
      <TouchableNativeFeedback
        onPress={onPress}
        disabled={disabled}
        useForeground
        background={TouchableNativeFeedback.Ripple("rgba(255,255,255,0.25)", false)}
      >
        <View style={[style, disabled && styles.disabled]}>{children}</View>
      </TouchableNativeFeedback>
    );
  }
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [style, disabled && styles.disabled, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

// ─── PrayerCard ───────────────────────────────────────────────────────────────
export const PrayerCard = memo(
  function PrayerCard({ prayer, entry, onMark, date, time, now }: Props) {
    const { t } = useTranslation();
    const scheme = useColorScheme();
    const themePref = useAppStore((s) => s.themePreference);
    const isDark = themePref === "system" ? scheme === "dark" : themePref === "dark";

    // ── Optimistic local status ──────────────────────────────────────────────
    const [localStatus, setLocalStatus] = useState<PrayerStatus>(entry.status);

    // Sync from store whenever the real entry changes
    useEffect(() => {
      setLocalStatus(entry.status);
    }, [entry.status]);

    // Internal tick — forces re-render every 60s so isUpcoming flips
    // exactly when the prayer time passes, without relying on the parent clock.
    const [, setTick] = useState(0);
    useEffect(() => {
      const id = setInterval(() => setTick((n) => n + 1), 60_000);
      return () => clearInterval(id);
    }, []);

    // ── Stable refs ──────────────────────────────────────────────────────────
    const nowRef  = useRef(now);
    nowRef.current = now;

    // ── Upcoming check ───────────────────────────────────────────────────────
    // Use new Date() directly — not the `now` prop — so this is always
    // accurate at render time regardless of when the parent last ticked.
    const currentNow = new Date();
    const isUpcoming = (() => {
      if (time) {
        const [h, m] = time.split(":").map(Number);
        const prayerToday = new Date(currentNow);
        prayerToday.setHours(h, m, 0, 0);
        return prayerToday.getTime() > currentNow.getTime();
      }
      return !isPrayerPast(prayer, currentNow);
    })();

    const isPrayed = localStatus === "prayed";
    const isLocked = isUpcoming;

    // ── Handlers ─────────────────────────────────────────────────────────────
    const handlePrayed = useCallback(() => {
      // Always save as "prayed" — this is the user's explicit confirmation.
      // Never auto-downgrade to "late"; the separate Late button exists for that.
      const next: PrayerStatus = localStatus === "prayed" ? "not_marked" : "prayed";
      setLocalStatus(next);
      onMark(next);
    }, [localStatus, onMark]);

    const handleMissed = useCallback(() => {
      const next: PrayerStatus = localStatus === "missed" ? "not_marked" : "missed";
      setLocalStatus(next);
      onMark(next);
    }, [localStatus, onMark]);

    const handleLate = useCallback(() => {
      const next: PrayerStatus = localStatus === "late" ? "not_marked" : "late";
      setLocalStatus(next);
      onMark(next);
    }, [localStatus, onMark]);

    // ── Derived visuals ──────────────────────────────────────────────────────
    const displayTime = time ? to12h(time) : "—";

    const cardBorder =
      localStatus === "prayed"  ? (isDark ? "#166534" : "#86efac") :
      localStatus === "missed"  ? (isDark ? "#991b1b" : "#fca5a5") :
      localStatus === "late"    ? (isDark ? "#92400e" : "#fde68a") :
      localStatus === "pending" ? (isDark ? "#1e40af" : "#93c5fd") :
                                  (isDark ? "#1e293b" : "#e2e8f0");

    const cardBg =
      localStatus === "prayed"  ? (isDark ? "rgba(21,128,61,0.12)"  : "#f0fdf4") :
      localStatus === "missed"  ? (isDark ? "rgba(153,27,27,0.12)"  : "#fef2f2") :
      localStatus === "late"    ? (isDark ? "rgba(146,64,14,0.12)"  : "#fffbeb") :
                                  (isDark ? "#0f172a" : "#ffffff");

    const iconCol =
      localStatus === "prayed"  ? "#15803d" :
      localStatus === "missed"  ? "#ef4444" :
      localStatus === "late"    ? "#eab308" :
      localStatus === "pending" ? "#3b82f6" :
      isDark ? "#94a3b8" : "#64748b";

    const prayedBtnBg    = isPrayed ? "#15803d" : isDark ? "#1e293b" : "#f8fafc";
    const prayedBtnBdr   = isPrayed ? "#15803d" : isDark ? "#334155" : "#e2e8f0";
    const missedActive   = localStatus === "missed";
    const lateActive     = localStatus === "late";

    return (
      <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>

        {/* ── Header ── */}
        <View style={styles.row}>
          <View style={[styles.iconWrap, { backgroundColor: isDark ? "#1e293b" : "#f1f5f9" }]}>
            <Ionicons name={PRAYER_ICONS[prayer]} size={22} color={iconCol} />
          </View>
          <View style={styles.nameCol}>
            <Text style={[styles.prayerName, { color: isDark ? "#f8fafc" : "#0f172a" }]}>
              {t(`prayer.${prayer}`)}
            </Text>
            <View style={styles.timeRow}>
              <Ionicons name="time-outline" size={11} color={isDark ? "#64748b" : "#94a3b8"} />
              <Text style={[styles.timeText, { color: isDark ? "#64748b" : "#94a3b8" }]}>
                {" "}{displayTime}
              </Text>
            </View>
          </View>
          <StatusBadge status={localStatus} isUpcoming={isUpcoming} />
        </View>

        {/* ── Pending hint ── */}
        {localStatus === "pending" && (
          <View style={[styles.hint, { backgroundColor: isDark ? "rgba(59,130,246,0.15)" : "#eff6ff" }]}>
            <Ionicons name="notifications-outline" size={14} color="#3b82f6" />
            <Text style={styles.hintText}>
              {" "}{t("tracker.pendingHint", { name: t(`prayer.${prayer}`) })}
            </Text>
          </View>
        )}

        {/* ── Action buttons ── */}
        <View style={styles.btnRow}>

          {/* Mark Prayed */}
          <TapButton
            onPress={handlePrayed}
            disabled={isLocked}
            style={[styles.btnBase, styles.btnFlex, { backgroundColor: prayedBtnBg, borderColor: prayedBtnBdr }]}
          >
            <View style={styles.btnInner}>
              <Ionicons
                name="checkmark"
                size={15}
                color={isPrayed ? "#fff" : isDark ? "#cbd5e1" : "#475569"}
              />
              <Text style={[styles.btnLabel, { color: isPrayed ? "#fff" : isDark ? "#cbd5e1" : "#475569" }]}>
                {t("tracker.markPrayed")}
              </Text>
            </View>
          </TapButton>

          <View style={styles.btnGap} />

          {/* Missed */}
          <TapButton
            onPress={handleMissed}
            disabled={isLocked || isPrayed}
            style={[
              styles.btnBase,
              styles.btnSquare,
              {
                backgroundColor: missedActive ? "#ef4444" : isDark ? "#1e293b" : "#f8fafc",
                borderColor:     missedActive ? "#ef4444" : isDark ? "#334155" : "#e2e8f0",
              },
            ]}
          >
            <Ionicons
              name="close"
              size={20}
              color={missedActive ? "#fff" : isDark ? "#94a3b8" : "#64748b"}
            />
          </TapButton>

          <View style={styles.btnGap} />

          {/* Late */}
          <TapButton
            onPress={handleLate}
            disabled={isLocked || isPrayed}
            style={[
              styles.btnBase,
              styles.btnSquare,
              {
                backgroundColor: lateActive ? "#eab308" : isDark ? "#1e293b" : "#f8fafc",
                borderColor:     lateActive ? "#eab308" : isDark ? "#334155" : "#e2e8f0",
              },
            ]}
          >
            <Ionicons
              name="time-outline"
              size={18}
              color={lateActive ? "#fff" : isDark ? "#94a3b8" : "#64748b"}
            />
          </TapButton>

        </View>
      </View>
    );
  },
  // Custom comparator — skip re-render if nothing meaningful changed.
  // We intentionally do NOT compare `now` here — the card computes
  // isUpcoming fresh on every render using `now ?? new Date()`, so
  // even a stale `now` prop still gives a correct result.
  (prev, next) =>
    prev.entry.status    === next.entry.status    &&
    prev.entry.timestamp === next.entry.timestamp &&
    prev.prayer          === next.prayer          &&
    prev.date            === next.date            &&
    prev.time            === next.time,
);

// ─── StatusBadge ──────────────────────────────────────────────────────────────
function StatusBadge({ status, isUpcoming }: { status: PrayerStatus; isUpcoming: boolean }) {
  const { t } = useTranslation();
  if (isUpcoming)
    return (
      <View style={[styles.badge, { backgroundColor: "rgba(148,163,184,0.15)" }]}>
        <Text style={[styles.badgeText, { color: "#94a3b8" }]}>{t("tracker.statusUpcoming")}</Text>
      </View>
    );
  if (status === "prayed")
    return (
      <View style={[styles.badge, { backgroundColor: "#15803d", flexDirection: "row", alignItems: "center", gap: 3 }]}>
        <Ionicons name="checkmark" size={10} color="#fff" />
        <Text style={[styles.badgeText, { color: "#fff" }]}>{t("tracker.statusPrayed")}</Text>
      </View>
    );
  if (status === "missed")
    return (
      <View style={[styles.badge, { backgroundColor: "#ef4444" }]}>
        <Text style={[styles.badgeText, { color: "#fff" }]}>{t("tracker.statusMissed")}</Text>
      </View>
    );
  if (status === "late")
    return (
      <View style={[styles.badge, { backgroundColor: "#eab308" }]}>
        <Text style={[styles.badgeText, { color: "#fff" }]}>{t("tracker.statusLate")}</Text>
      </View>
    );
  if (status === "pending")
    return (
      <View style={[styles.badge, { backgroundColor: "rgba(59,130,246,0.15)" }]}>
        <Text style={[styles.badgeText, { color: "#3b82f6" }]}>{t("tracker.statusPending")}</Text>
      </View>
    );
  return null;
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    elevation: 2,
  },
  row:      { flexDirection: "row", alignItems: "center" },
  iconWrap: { height: 44, width: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", marginRight: 12 },
  nameCol:  { flex: 1 },
  prayerName: { fontSize: 16, fontWeight: "700" },
  timeRow:  { flexDirection: "row", alignItems: "center", marginTop: 2 },
  timeText: { fontSize: 12 },
  badge:    { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeText:{ fontSize: 10, fontWeight: "700" },
  hint:     { flexDirection: "row", alignItems: "center", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, marginTop: 10 },
  hintText: { fontSize: 12, color: "#3b82f6", flex: 1 },
  btnRow:   { flexDirection: "row", marginTop: 12, alignItems: "center" },
  btnBase:  { height: 42, borderRadius: 12, alignItems: "center", justifyContent: "center", borderWidth: 1, overflow: "hidden" },
  btnFlex:  { flex: 1 },
  btnSquare:{ width: 42 },
  btnGap:   { width: 8 },
  btnInner: { flexDirection: "row", alignItems: "center", gap: 6 },
  btnLabel: { fontSize: 13, fontWeight: "600" },
  disabled: { opacity: 0.35 },
  pressed:  { opacity: 0.7 },
});
