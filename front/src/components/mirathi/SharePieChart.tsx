import { useEffect, useRef } from "react";
import { Animated, Text, View } from "react-native";
import type { HeirResult } from "../../engine/inheritanceTypes";

const COLORS = [
  "#c9a227", "#1e3a5f", "#15803d", "#7c3aed", "#dc2626",
  "#0891b2", "#d97706", "#059669", "#9333ea", "#e11d48",
  "#0284c7", "#65a30d", "#b45309", "#6366f1", "#14b8a6",
];

interface SharePieChartProps {
  heirs: HeirResult[];
  size?: number;
  isDark: boolean;
}

/**
 * Pure React Native pie chart — no external chart library needed.
 * Uses SVG-style arc calculations rendered as View segments.
 * For simplicity, renders a horizontal bar chart that visually represents
 * proportional shares (a true SVG pie requires react-native-svg).
 */
export function SharePieChart({ heirs, size = 200, isDark }: SharePieChartProps) {
  const activeHeirs = heirs.filter((h) => !h.isBlocked && h.totalAmount > 0);
  const animValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    animValue.setValue(0);
    Animated.timing(animValue, {
      toValue: 1,
      duration: 600,
      useNativeDriver: false,
    }).start();
  }, [heirs.length]);

  if (activeHeirs.length === 0) return null;

  return (
    <View>
      {/* Proportional bar chart */}
      <View className="rounded-xl overflow-hidden mb-3" style={{ height: 20 }}>
        <View className="flex-row h-full">
          {activeHeirs.map((heir, i) => (
            <Animated.View
              key={`${heir.type}-${i}`}
              style={{
                flex: heir.percentage,
                backgroundColor: COLORS[i % COLORS.length],
                opacity: animValue,
              }}
            />
          ))}
        </View>
      </View>

      {/* Legend */}
      <View className="flex-row flex-wrap gap-x-4 gap-y-2">
        {activeHeirs.map((heir, i) => (
          <View key={`legend-${i}`} className="flex-row items-center gap-1.5">
            <View
              className="h-3 w-3 rounded-sm"
              style={{ backgroundColor: COLORS[i % COLORS.length] }}
            />
            <Text className="text-[11px] text-slate-600 dark:text-slate-400">
              {heir.label} ({heir.percentage.toFixed(1)}%)
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
