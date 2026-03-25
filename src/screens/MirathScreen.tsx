import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Switch, Text, TextInput, View } from "react-native";

import { Screen } from "../components/Screen";
import { calculateMirath } from "../lib/mirath";

export function MirathScreen() {
  const { t } = useTranslation();
  const [estate, setEstate] = useState("100000");
  const [sons, setSons] = useState("2");
  const [daughters, setDaughters] = useState("1");
  const [hasSpouse, setHasSpouse] = useState(true);

  const parsed = useMemo(() => {
    const E = parseFloat(estate.replace(/,/g, ""));
    const s = parseInt(sons, 10);
    const d = parseInt(daughters, 10);
    return calculateMirath({
      estate: Number.isFinite(E) ? E : 0,
      sons: Number.isFinite(s) ? s : 0,
      daughters: Number.isFinite(d) ? d : 0,
      hasSpouse,
    });
  }, [estate, sons, daughters, hasSpouse]);

  return (
    <Screen>
      <ScrollView className="flex-1 px-5 pt-4" contentContainerStyle={{ paddingBottom: 32 }}>
        <Text className="text-2xl font-bold text-primary dark:text-slate-100 mb-1">{t("mirath.title")}</Text>
        <Text className="text-slate-500 dark:text-slate-400 mb-6">{t("mirath.subtitle")}</Text>

        <View className="mb-4">
          <Text className="text-slate-700 dark:text-slate-200 mb-2">{t("mirath.estate")}</Text>
          <TextInput
            value={estate}
            onChangeText={setEstate}
            keyboardType="decimal-pad"
            className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-slate-900 dark:text-slate-100"
          />
        </View>

        <View className="flex-row gap-4 mb-4">
          <View className="flex-1">
            <Text className="text-slate-700 dark:text-slate-200 mb-2">{t("mirath.sons")}</Text>
            <TextInput
              value={sons}
              onChangeText={setSons}
              keyboardType="number-pad"
              className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-slate-900 dark:text-slate-100"
            />
          </View>
          <View className="flex-1">
            <Text className="text-slate-700 dark:text-slate-200 mb-2">{t("mirath.daughters")}</Text>
            <TextInput
              value={daughters}
              onChangeText={setDaughters}
              keyboardType="number-pad"
              className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-slate-900 dark:text-slate-100"
            />
          </View>
        </View>

        <View className="flex-row items-center justify-between mb-6 rounded-2xl border border-slate-200 dark:border-slate-700 px-4 py-3">
          <Text className="text-slate-800 dark:text-slate-100">{t("mirath.hasSpouse")}</Text>
          <Switch value={hasSpouse} onValueChange={setHasSpouse} />
        </View>

        {!parsed.valid && parsed.message && (
          <View className="rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 p-4 mb-4">
            <Text className="text-red-800 dark:text-red-200">{t(`mirath.${parsed.message}`)}</Text>
          </View>
        )}

        {parsed.valid && (
          <View className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 gap-2">
            <Row label={t("mirath.spouseShare")} value={parsed.spouse.toFixed(2)} />
            <Row label={t("mirath.childrenTotal")} value={parsed.toChildren.toFixed(2)} />
            {parsed.perSon > 0 && <Row label={t("mirath.perSon")} value={parsed.perSon.toFixed(2)} />}
            {parsed.perDaughter > 0 && <Row label={t("mirath.perDaughter")} value={parsed.perDaughter.toFixed(2)} />}
          </View>
        )}

        <Text className="text-sm text-slate-500 dark:text-slate-400 mt-6 leading-5">{t("mirath.warning")}</Text>
      </ScrollView>
    </Screen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between">
      <Text className="text-slate-600 dark:text-slate-300">{label}</Text>
      <Text className="font-semibold text-slate-900 dark:text-slate-100">{value}</Text>
    </View>
  );
}
