import * as Haptics from "expo-haptics";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Pressable, Text, View } from "react-native";

import { Screen } from "../components/Screen";

export function TasbihScreen() {
  const { t } = useTranslation();
  const [count, setCount] = useState(0);

  const increment = useCallback(() => {
    setCount((c) => c + 1);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
  }, []);

  const reset = useCallback(() => {
    Alert.alert(t("tasbih.reset"), t("tasbih.resetConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      { text: t("tasbih.reset"), style: "destructive", onPress: () => setCount(0) },
    ]);
  }, [t]);

  return (
    <Screen>
      <View className="flex-1 items-center justify-center px-8">
        <Text className="text-xl text-slate-600 dark:text-slate-300 mb-8">{t("tasbih.subtitle")}</Text>
        <Text className="text-7xl font-bold text-primary dark:text-slate-100 mb-12 tabular-nums">{count}</Text>
        <Pressable
          onPress={increment}
          className="h-48 w-48 rounded-full bg-primary dark:bg-slate-700 items-center justify-center shadow-lg active:opacity-90 mb-8"
        >
          <Text className="text-white text-xl font-semibold">{t("tasbih.title")}</Text>
        </Pressable>
        <Pressable
          onPress={reset}
          className="rounded-2xl border border-slate-300 dark:border-slate-600 px-8 py-3"
        >
          <Text className="text-slate-700 dark:text-slate-200 font-medium">{t("tasbih.reset")}</Text>
        </Pressable>
      </View>
    </Screen>
  );
}
