import { Ionicons } from "@expo/vector-icons";
import { Image, Linking, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Screen } from "../components/Screen";

const FEATURES: { icon: keyof typeof Ionicons.glyphMap; title: string; desc: string }[] = [
  { icon: "time-outline", title: "Prayer Times", desc: "Accurate daily prayer schedule with live countdown." },
  { icon: "map-outline", title: "Mosque Finder", desc: "Locate nearby mosques with iqamah times and directions." },
  { icon: "ellipse-outline", title: "Digital Tasbih", desc: "Track your dhikr with goals and quick presets." },
  { icon: "calculator-outline", title: "Zakat Calculator", desc: "Calculate your zakat obligation with ease." },
  { icon: "pie-chart-outline", title: "Mirath Calculator", desc: "Islamic inheritance distribution based on Shariah." },
];

export function AboutScreen() {
  const insets = useSafeAreaInsets();

  return (
    <Screen edges={["left", "right"]} showHeader showBack headerTitle="About Us">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5 pt-6">
          {/* App identity */}
          <View className="items-center mb-8">
            <View className="h-20 w-20 rounded-3xl overflow-hidden mb-4"
              style={{ shadowColor: "#15803d", shadowOpacity: 0.3, shadowRadius: 12, elevation: 6 }}>
              <Image source={require("../../assets/logo.png")} style={{ width: 80, height: 80 }} resizeMode="contain" />
            </View>
            <Text className="text-[26px] font-bold text-green-700 dark:text-green-400 mb-1">DeenHub</Text>
            <Text className="text-[13px] text-slate-500 dark:text-slate-400">Version 2.0.0</Text>
            <Text className="text-[13px] text-slate-500 dark:text-slate-400 mt-1 text-center px-8 leading-5">
              Your daily Islamic companion — built with care for the Muslim community.
            </Text>
          </View>

          {/* Features */}
          <Text className="text-[14px] font-bold text-slate-700 dark:text-slate-200 mb-3 uppercase tracking-wide">
            Features
          </Text>
          <View className="gap-3 mb-8">
            {FEATURES.map((f) => (
              <View key={f.title} className="flex-row items-start gap-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-4 py-3">
                <View className="h-9 w-9 rounded-xl bg-green-100 dark:bg-green-900/40 items-center justify-center mt-0.5">
                  <Ionicons name={f.icon} size={18} color="#15803d" />
                </View>
                <View className="flex-1">
                  <Text className="text-[14px] font-semibold text-slate-800 dark:text-slate-100">{f.title}</Text>
                  <Text className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5 leading-4">{f.desc}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* Mission */}
          <View className="rounded-2xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 px-4 py-4 mb-6">
            <Text className="text-[13px] font-bold text-green-800 dark:text-green-300 mb-1">Our Mission</Text>
            <Text className="text-[12px] text-green-700 dark:text-green-400 leading-5">
              DeenHub aims to make Islamic practice accessible, accurate, and beautiful for Muslims everywhere — whether at home or on the go.
            </Text>
          </View>

          {/* Disclaimer */}
          <Text className="text-[11px] text-slate-400 dark:text-slate-500 text-center leading-5 px-4">
            Prayer times and calculations are for educational purposes. Please consult a qualified scholar for religious rulings.
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
}
