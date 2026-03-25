import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, TextInput, View } from "react-native";

import { Screen } from "../components/Screen";
import { calculateZakatDue, parseMoney } from "../lib/zakat";

export function ZakatScreen() {
  const { t } = useTranslation();
  const [cash, setCash] = useState("");
  const [gold, setGold] = useState("");
  const [silver, setSilver] = useState("");
  const [debts, setDebts] = useState("");

  const result = useMemo(() => {
    const c = parseMoney(cash);
    const g = parseMoney(gold);
    const s = parseMoney(silver);
    const d = parseMoney(debts);
    const net = Math.max(0, c + g + s - d);
    const due = calculateZakatDue(c, g, s, d);
    return { net, due };
  }, [cash, gold, silver, debts]);

  return (
    <Screen>
      <ScrollView className="flex-1 px-5 pt-4" contentContainerStyle={{ paddingBottom: 32 }}>
        <Text className="text-2xl font-bold text-primary dark:text-slate-100 mb-1">{t("zakat.title")}</Text>
        <Text className="text-slate-500 dark:text-slate-400 mb-6">{t("zakat.subtitle")}</Text>

        {(
          [
            ["cash", cash, setCash] as const,
            ["gold", gold, setGold] as const,
            ["silver", silver, setSilver] as const,
            ["debts", debts, setDebts] as const,
          ] as const
        ).map(([key, value, setValue]) => (
          <View key={key} className="mb-4">
            <Text className="text-slate-700 dark:text-slate-200 mb-2">{t(`zakat.${key}`)}</Text>
            <TextInput
              value={value}
              onChangeText={setValue}
              keyboardType="decimal-pad"
              placeholder="0"
              placeholderTextColor="#94a3b8"
              className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-slate-900 dark:text-slate-100"
            />
          </View>
        ))}

        <View className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 mb-4">
          <Text className="text-slate-600 dark:text-slate-300">{t("zakat.netAssets")}</Text>
          <Text className="text-2xl font-semibold text-primary dark:text-slate-100">{result.net.toFixed(2)}</Text>
        </View>

        <View className="rounded-2xl bg-primary/10 dark:bg-slate-800 border border-primary/30 p-4 mb-4">
          <Text className="text-slate-600 dark:text-slate-300">{t("zakat.zakatDue")}</Text>
          <Text className="text-3xl font-bold text-primary dark:text-accent-muted">{result.due.toFixed(2)}</Text>
        </View>

        <Text className="text-sm text-slate-500 dark:text-slate-400 leading-5">{t("zakat.note")}</Text>
      </ScrollView>
    </Screen>
  );
}
