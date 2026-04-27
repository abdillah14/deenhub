import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import type { HeirResult } from "../../engine/inheritanceTypes";

const COLORS = [
  "#c9a227", "#1e3a5f", "#15803d", "#7c3aed", "#dc2626",
  "#0891b2", "#d97706", "#059669", "#9333ea", "#e11d48",
  "#0284c7", "#65a30d", "#b45309", "#6366f1", "#14b8a6",
];

interface ResultTableProps {
  heirs: HeirResult[];
  netEstate: number;
  isDark: boolean;
  formatMoney: (n: number) => string;
}

export function ResultTable({ heirs, isDark, formatMoney }: ResultTableProps) {
  const activeHeirs = heirs.filter((h) => !h.isBlocked && h.totalAmount > 0);
  const blockedHeirs = heirs.filter((h) => h.isBlocked);

  return (
    <View>
      {/* Table header */}
      <View className="flex-row pb-2 border-b border-slate-200 dark:border-slate-700 mb-1">
        <Text className="flex-1 text-[10px] font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">
          Heir
        </Text>
        <Text className="w-16 text-[10px] font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500 text-center">
          Share
        </Text>
        <Text className="w-14 text-[10px] font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500 text-center">
          %
        </Text>
        <Text className="w-24 text-[10px] font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500 text-right">
          Amount
        </Text>
      </View>

      {activeHeirs.map((heir, i) => (
        <View
          key={`${heir.type}-${i}`}
          className="flex-row items-center py-2.5 border-b border-slate-100 dark:border-slate-800"
        >
          <View className="flex-1 flex-row items-center gap-2">
            <View
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: COLORS[i % COLORS.length] }}
            />
            <Text className="text-[13px] text-slate-700 dark:text-slate-200 font-medium flex-1">
              {heir.label}
            </Text>
          </View>
          <Text className="w-16 text-[11px] text-slate-500 dark:text-slate-400 text-center">
            {heir.isAsaba
              ? `${heir.shareNumerator}/${heir.shareDenominator}`
              : heir.shareFraction === "residue"
                ? "Residue"
                : heir.shareFraction}
          </Text>
          <Text className="w-14 text-[12px] font-semibold text-slate-700 dark:text-slate-300 text-center tabular-nums">
            {heir.percentage.toFixed(1)}%
          </Text>
          <Text className="w-24 text-[12px] font-bold text-slate-800 dark:text-slate-100 text-right tabular-nums">
            {formatMoney(heir.totalAmount)}
          </Text>
        </View>
      ))}

      {/* Total row */}
      <View className="flex-row items-center pt-3 mt-1 border-t border-slate-200 dark:border-slate-700">
        <Text className="flex-1 text-[13px] font-bold text-slate-800 dark:text-slate-100">
          Total Distributed
        </Text>
        <Text className="text-[13px] font-bold text-accent dark:text-accent-muted tabular-nums">
          {formatMoney(activeHeirs.reduce((s, h) => s + h.totalAmount, 0))}
        </Text>
      </View>

      {/* Blocked heirs */}
      {blockedHeirs.length > 0 && (
        <View className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Text className="text-[10px] font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500 mb-2">
            Blocked Heirs (Hijb)
          </Text>
          {blockedHeirs.map((heir, i) => (
            <View key={`blocked-${i}`} className="flex-row items-start gap-2 mb-1.5">
              <View className="h-4 w-4 rounded-full bg-red-100 dark:bg-red-900/30 items-center justify-center mt-0.5">
                <Ionicons name="ban-outline" size={10} color="#dc2626" />
              </View>
              <View className="flex-1">
                <Text className="text-[12px] text-slate-500 dark:text-slate-400 font-medium">
                  {heir.label}
                </Text>
                <Text className="text-[11px] text-slate-400 dark:text-slate-500 leading-4">
                  {heir.blockingReason}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
