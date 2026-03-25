import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Dimensions, FlatList, ListRenderItem, Pressable, Text, View, ViewToken } from "react-native";

import type { RootStackParamList } from "../navigation/RootNavigator";

const { width } = Dimensions.get("window");

type Props = NativeStackScreenProps<RootStackParamList, "Onboarding">;

type Slide = { id: string; titleKey: string; bodyKey: string };

const SLIDES: Slide[] = [
  { id: "1", titleKey: "onboarding.slide1Title", bodyKey: "onboarding.slide1Body" },
  { id: "2", titleKey: "onboarding.slide2Title", bodyKey: "onboarding.slide2Body" },
  { id: "3", titleKey: "onboarding.slide3Title", bodyKey: "onboarding.slide3Body" },
];

export function OnboardingScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const listRef = useRef<FlatList>(null);
  const [index, setIndex] = useState(0);

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems[0]?.index != null) setIndex(viewableItems[0].index);
  }).current;

  const renderItem: ListRenderItem<Slide> = ({ item }) => (
    <View style={{ width }} className="flex-1 justify-center px-8">
      <Text className="text-3xl font-bold text-primary dark:text-slate-100 mb-4">{t(item.titleKey)}</Text>
      <Text className="text-base leading-6 text-slate-600 dark:text-slate-300">{t(item.bodyKey)}</Text>
    </View>
  );

  const last = index === SLIDES.length - 1;

  return (
    <View className="flex-1 bg-surface dark:bg-surface-dark">
      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        style={{ flex: 1 }}
        showsHorizontalScrollIndicator={false}
        renderItem={renderItem}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        onScrollToIndexFailed={({ index }) => {
          setTimeout(() => listRef.current?.scrollToIndex({ index, animated: true }), 120);
        }}
      />
      <View className="flex-row justify-center pb-2 gap-2">
        {SLIDES.map((_, i) => (
          <View
            key={String(i)}
            className={`h-2 rounded-full ${i === index ? "w-8 bg-primary" : "w-2 bg-slate-300 dark:bg-slate-600"}`}
          />
        ))}
      </View>
      <View className="flex-row justify-end px-6 pb-10 pt-4">
        <Pressable
          onPress={() => {
            if (last) {
              navigation.navigate("Language");
            } else {
              listRef.current?.scrollToIndex({ index: index + 1, animated: true });
            }
          }}
          className="rounded-2xl bg-primary px-8 py-4 active:opacity-90"
        >
          <Text className="text-white font-semibold text-lg">{last ? t("onboarding.getStarted") : t("onboarding.next")}</Text>
        </Pressable>
      </View>
    </View>
  );
}
