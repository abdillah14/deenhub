import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useRef } from "react";
import { Animated, Pressable, StatusBar, Text, View, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { ADHKAR_PRESETS } from "../data/adhkarPresets";
import { useTasbihStore } from "../store/tasbihStore";
import { useAppStore } from "../store/appStore";
import type { RootStackParamList } from "../navigation/RootNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "FocusMode">;

const RING = 260;
const BORDER = 12;

function FocusRing({ pct, isDark }: { pct: number; isDark: boolean }) {
  const clamp = Math.min(100, Math.max(0, pct));
  const rightDeg = clamp >= 50 ? 180 : (clamp / 50) * 180;
  const leftDeg = clamp > 50 ? ((clamp - 50) / 50) * 180 : 0;
  const trackColor = isDark ? "#14532d" : "#bbf7d0";
  const fillColor = "#16a34a";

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

export function FocusModeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const themePref = useAppStore((s) => s.themePreference);
  const isDark = themePref === "system" ? scheme === "dark" : themePref === "dark";

  const selectedId = useTasbihStore((s) => s.selectedId);
  const goals = useTasbihStore((s) => s.goals);
  const currentSession = useTasbihStore((s) => s.currentSession);
  const vibrationEnabled = useTasbihStore((s) => s.vibrationEnabled);
  const increment = useTasbihStore((s) => s.increment);
  const resetSession = useTasbihStore((s) => s.resetSession);
  const startSession = useTasbihStore((s) => s.startSession);

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const prevCount = useRef(-1);

  useEffect(() => {
    startSession();
  }, [startSession]);

  const count = currentSession?.dhikrId === selectedId ? currentSession.currentCount : 0;
  const goal = goals[selectedId] ?? 33;
  const pct = Math.round(Math.min(1, count / goal) * 100);
  const reached = count >= goal;

  const preset = ADHKAR_PRESETS.find((p) => p.id === selectedId);

  const pulseIn = useCallback(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(scaleAnim, { toValue: 0.94, useNativeDriver: true, speed: 50, bounciness: 0 }),
        Animated.timing(glowAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 8 }),
        Animated.timing(glowAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]),
    ]).start();
  }, [scaleAnim, glowAnim]);

  const onTap = useCallback(() => {
    increment();
    pulseIn();
    if (vibrationEnabled) {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
    }
  }, [increment, pulseIn, vibrationEnabled]);

  useEffect(() => {
    if (prevCount.current === -1) { prevCount.current = count; return; }
    if (count >= goal && goal > 0 && prevCount.current < goal && vibrationEnabled) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    }
    prevCount.current = count;
  }, [count, goal, vibrationEnabled]);

  const bg = isDark ? "#020617" : "#f0fdf4";
  const textPrimary = isDark ? "#f0fdf4" : "#14532d";
  const textSecondary = isDark ? "#86efac" : "#16a34a";
  const cardBg = isDark ? "#0f172a" : "#ffffff";

  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.25] });

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={bg} />

      {/* Header */}
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 20, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: isDark ? "#1e293b" : "#dcfce7", alignItems: "center", justifyContent: "center" }}
          hitSlop={8}
        >
          <Ionicons name="chevron-down" size={22} color={textSecondary} />
        </Pressable>
        <Text style={{ fontSize: 13, fontWeight: "700", color: textSecondary, letterSpacing: 2, textTransform: "uppercase" }}>
          Focus Mode
        </Text>
        <Pressable
          onPress={resetSession}
          style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: isDark ? "#1e293b" : "#dcfce7", alignItems: "center", justifyContent: "center" }}
          hitSlop={8}
        >
          <Ionicons name="refresh" size={18} color={textSecondary} />
        </Pressable>
      </View>

      {/* Arabic text */}
      <View style={{ alignItems: "center", marginTop: 32, paddingHorizontal: 24 }}>
        <Text style={{ fontSize: 38, color: textPrimary, textAlign: "center", lineHeight: 56, fontWeight: "300" }}>
          {preset?.arabic ?? ""}
        </Text>
        {preset?.transliteration ? (
          <Text style={{ fontSize: 16, color: textSecondary, marginTop: 8, fontStyle: "italic" }}>
            {preset.transliteration}
          </Text>
        ) : null}
        {preset?.translation ? (
          <Text style={{ fontSize: 13, color: isDark ? "#64748b" : "#6b7280", marginTop: 4, textAlign: "center" }}>
            {preset.translation}
          </Text>
        ) : null}
      </View>

      {/* Counter ring */}
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Pressable
          onPress={onTap}
          style={{ width: RING, height: RING, alignItems: "center", justifyContent: "center" }}
          accessibilityRole="button"
          accessibilityLabel="Tap to count dhikr"
        >
          {/* Glow layer */}
          <Animated.View
            style={{
              position: "absolute",
              width: RING + 40,
              height: RING + 40,
              borderRadius: (RING + 40) / 2,
              backgroundColor: "#16a34a",
              opacity: glowOpacity,
            }}
          />
          <FocusRing pct={pct} isDark={isDark} />
          <Animated.View
            style={{
              width: RING - BORDER * 3.5,
              height: RING - BORDER * 3.5,
              borderRadius: (RING - BORDER * 3.5) / 2,
              backgroundColor: cardBg,
              alignItems: "center",
              justifyContent: "center",
              transform: [{ scale: scaleAnim }],
              shadowColor: "#000",
              shadowOpacity: 0.08,
              shadowRadius: 20,
              elevation: 6,
            }}
          >
            <Text style={{ fontSize: 64, fontWeight: "800", color: textPrimary, lineHeight: 72 }}>
              {count}
            </Text>
            <Text style={{ fontSize: 14, color: textSecondary, marginTop: 2 }}>
              / {goal}
            </Text>
            {reached && (
              <Text style={{ fontSize: 11, color: "#16a34a", fontWeight: "700", marginTop: 6, letterSpacing: 1 }}>
                ✓ GOAL REACHED
              </Text>
            )}
          </Animated.View>
        </Pressable>
      </View>

      {/* Bottom bar */}
      <View style={{ paddingBottom: insets.bottom + 24, paddingHorizontal: 24, alignItems: "center" }}>
        <Text style={{ fontSize: 12, color: isDark ? "#475569" : "#9ca3af", letterSpacing: 1 }}>
          {pct}% complete · tap anywhere to count
        </Text>
      </View>
    </View>
  );
}
