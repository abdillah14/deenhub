import { Ionicons } from "@expo/vector-icons";
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  type DrawerContentComponentProps,
} from "@react-navigation/drawer";
import { useTranslation } from "react-i18next";
import { Image, Pressable, Text, View, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AboutScreen } from "../screens/AboutScreen";
import { SettingsScreen } from "../screens/SettingsScreen";
import { useAppStore } from "../store/appStore";
import type { AppLanguage } from "../i18n";
import { MainTabs } from "./MainTabs";

export type DrawerParamList = {
  Tabs: undefined;
  Settings: undefined;
  About: undefined;
};

const Drawer = createDrawerNavigator<DrawerParamList>();

// ─── Drawer item ──────────────────────────────────────────────────────────────
function DrawerItem({
  icon,
  label,
  active,
  onPress,
  isDark,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  active: boolean;
  onPress: () => void;
  isDark: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-center gap-3 mx-3 px-4 py-3.5 rounded-2xl mb-1 active:opacity-80 ${
        active ? "bg-green-50 dark:bg-green-900/25" : "bg-transparent"
      }`}
    >
      <Ionicons
        name={icon}
        size={20}
        color={active ? "#15803d" : isDark ? "#94a3b8" : "#64748b"}
      />
      <Text
        className={`text-[15px] font-semibold ${
          active ? "text-green-700 dark:text-green-400" : "text-slate-700 dark:text-slate-300"
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
}

// ─── Custom drawer content ────────────────────────────────────────────────────
function CustomDrawerContent(props: DrawerContentComponentProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const themePref = useAppStore((s) => s.themePreference);
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const isDark = themePref === "system" ? scheme === "dark" : themePref === "dark";

  const currentRoute = props.state.routes[props.state.index]?.name;

  const LANG_OPTIONS: { code: AppLanguage; label: string }[] = [
    { code: "en", label: "EN" },
    { code: "sw", label: "SW" },
    { code: "fr", label: "FR" },
  ];

  return (
    <View className="flex-1 bg-white dark:bg-slate-950">
      <DrawerContentScrollView
        {...props}
        contentContainerStyle={{ paddingTop: 0 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Brand header ── */}
        <View
          style={{ paddingTop: insets.top + 16 }}
          className="px-6 pb-6 border-b border-slate-100 dark:border-slate-800 mb-3"
        >
          <View className="flex-row items-center gap-3 mb-1">
            <Image
              source={require("../../assets/logo.png")}
              style={{ width: 40, height: 40, borderRadius: 12 }}
              resizeMode="contain"
            />
            <View>
              <Text className="text-[18px] font-bold text-green-700 dark:text-green-400">DeenHub</Text>
              <Text className="text-[11px] text-slate-400 dark:text-slate-500">Your Islamic Companion</Text>
            </View>
          </View>
        </View>

        {/* ── Nav items ── */}
        <View className="pt-1">
          <DrawerItem
            icon="home-outline"
            label={t("tabs.home")}
            active={currentRoute === "Tabs"}
            onPress={() => props.navigation.navigate("Tabs")}
            isDark={isDark}
          />
          <DrawerItem
            icon="settings-outline"
            label={t("home.settings")}
            active={currentRoute === "Settings"}
            onPress={() => props.navigation.navigate("Settings")}
            isDark={isDark}
          />
          <DrawerItem
            icon="information-circle-outline"
            label="About Us"
            active={currentRoute === "About"}
            onPress={() => props.navigation.navigate("About")}
            isDark={isDark}
          />
        </View>

        {/* ── Divider ── */}
        <View className="mx-6 my-4 h-px bg-slate-100 dark:bg-slate-800" />

        {/* ── Language picker ── */}
        <View className="px-6 mb-4">
          <Text className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500 mb-3">
            {t("home.language")}
          </Text>
          <View className="flex-row gap-2">
            {LANG_OPTIONS.map(({ code, label }) => {
              const active = language === code;
              return (
                <Pressable
                  key={code}
                  onPress={() => void setLanguage(code)}
                  className={`flex-1 items-center py-2.5 rounded-xl border ${
                    active
                      ? "bg-green-700 border-green-700"
                      : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  <Text className={`text-[13px] font-bold ${active ? "text-white" : "text-slate-600 dark:text-slate-300"}`}>
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </DrawerContentScrollView>

      {/* ── Footer ── */}
      <View
        style={{ paddingBottom: insets.bottom + 12 }}
        className="px-6 pt-4 border-t border-slate-100 dark:border-slate-800"
      >
        <Text className="text-[11px] text-slate-400 dark:text-slate-500 text-center">
          DeenHub v2.0 • Made with ♥ for the Ummah by Abdillah Ally
        </Text>
      </View>
    </View>
  );
}

// ─── DrawerNavigator ──────────────────────────────────────────────────────────
export function DrawerNavigator() {
  const scheme = useColorScheme();
  const themePref = useAppStore((s) => s.themePreference);
  const isDark = themePref === "system" ? scheme === "dark" : themePref === "dark";

  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: "front",
        drawerStyle: {
          width: 280,
          backgroundColor: isDark ? "#020617" : "#ffffff",
        },
        overlayColor: "rgba(0,0,0,0.45)",
        swipeEdgeWidth: 40,
      }}
    >
      <Drawer.Screen name="Tabs" component={MainTabs} />
      <Drawer.Screen name="Settings" component={SettingsScreen} />
      <Drawer.Screen name="About" component={AboutScreen} />
    </Drawer.Navigator>
  );
}
