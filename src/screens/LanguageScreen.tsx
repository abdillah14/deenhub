import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { CommonActions } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

import type { AppLanguage } from "../i18n";
import type { RootStackParamList } from "../navigation/RootNavigator";
import { useAppStore } from "../store/appStore";

type Props = NativeStackScreenProps<RootStackParamList, "Language">;

const OPTIONS: { lang: AppLanguage; labelKey: string }[] = [
  { lang: "en", labelKey: "language.english" },
  { lang: "sw", labelKey: "language.swahili" },
  { lang: "fr", labelKey: "language.french" },
];

export function LanguageScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const completeSetup = useAppStore((s) => s.completeSetup);

  const pick = async (lang: AppLanguage) => {
    await completeSetup(lang);
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: "Main" }],
      }),
    );
  };

  return (
    <View className="flex-1 bg-surface dark:bg-surface-dark px-6 pt-16">
      <Text className="text-3xl font-bold text-primary dark:text-slate-100 mb-2">{t("language.title")}</Text>
      <Text className="text-slate-600 dark:text-slate-300 mb-10">{t("language.subtitle")}</Text>
      <View className="gap-4">
        {OPTIONS.map(({ lang, labelKey }) => (
          <Pressable
            key={lang}
            onPress={() => void pick(lang)}
            className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-6 py-5 active:opacity-90"
          >
            <Text className="text-lg font-semibold text-primary dark:text-slate-100">{t(labelKey)}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
