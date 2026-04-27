import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { HeirType } from "../../engine/inheritanceTypes";

interface HeirSelectorProps {
  label: string;
  type: HeirType;
  value: number;
  onChange: (count: number) => void;
  isDark: boolean;
  isBinary?: boolean; // true = toggle (0 or 1), false = stepper
  maxCount?: number;
}

export function HeirSelector({
  label,
  type,
  value,
  onChange,
  isDark,
  isBinary = false,
  maxCount = 20,
}: HeirSelectorProps) {
  if (isBinary) {
    const checked = value > 0;
    return (
      <Pressable
        onPress={() => onChange(checked ? 0 : 1)}
        className="flex-row items-center justify-between py-3 border-b border-slate-100 dark:border-slate-800 active:opacity-70"
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel={label}
      >
        <Text className="text-[14px] text-slate-700 dark:text-slate-200 font-medium flex-1">
          {label}
        </Text>
        <View
          className={`h-6 w-6 rounded-md border-2 items-center justify-center ${
            checked
              ? "bg-accent border-accent"
              : "bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600"
          }`}
        >
          {checked && <Ionicons name="checkmark" size={14} color="#fff" />}
        </View>
      </Pressable>
    );
  }

  return (
    <View className="flex-row items-center justify-between py-3 border-b border-slate-100 dark:border-slate-800">
      <Text className="text-[14px] text-slate-700 dark:text-slate-200 font-medium flex-1">
        {label}
      </Text>
      <View className="flex-row items-center gap-3">
        <Pressable
          onPress={() => onChange(Math.max(0, value - 1))}
          className="h-7 w-7 rounded-full border border-slate-300 dark:border-slate-600 items-center justify-center active:opacity-70"
          accessibilityLabel={`Decrease ${label}`}
        >
          <Ionicons name="remove" size={14} color={isDark ? "#94a3b8" : "#64748b"} />
        </Pressable>
        <Text className="text-[15px] font-bold text-slate-800 dark:text-slate-100 w-5 text-center tabular-nums">
          {value}
        </Text>
        <Pressable
          onPress={() => onChange(Math.min(maxCount, value + 1))}
          className="h-7 w-7 rounded-full border border-slate-300 dark:border-slate-600 items-center justify-center active:opacity-70"
          accessibilityLabel={`Increase ${label}`}
        >
          <Ionicons name="add" size={14} color={isDark ? "#94a3b8" : "#64748b"} />
        </Pressable>
      </View>
    </View>
  );
}
