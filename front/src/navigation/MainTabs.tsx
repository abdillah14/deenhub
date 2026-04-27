import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useTranslation } from "react-i18next";
import { useColorScheme } from "react-native";

import { HomeScreen } from "../screens/HomeScreen";
import { MirathScreen } from "../screens/MirathScreen";
import { PrayerTrackerScreen } from "../screens/PrayerTrackerScreen";
import { TasbihScreen } from "../screens/TasbihScreen";
import { ZakatScreen } from "../screens/ZakatScreen";
import { useAppStore } from "../store/appStore";

export type MainTabParamList = {
  Home: undefined;
  PrayerTracker: undefined;
  Tasbih: undefined;
  Zakat: undefined;
  Mirath: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabs() {
  const { t } = useTranslation();
  const scheme = useColorScheme();
  const themePref = useAppStore((s) => s.themePreference);
  const effective = themePref === "system" ? scheme ?? "light" : themePref;
  const isDark = effective === "dark";

  return (
    <Tab.Navigator
      detachInactiveScreens={false}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: isDark ? "#e8d48b" : "#1e3a5f",
        tabBarInactiveTintColor: isDark ? "#94a3b8" : "#64748b",
        tabBarStyle: {
          backgroundColor: isDark ? "#0f172a" : "#f8fafc",
          borderTopColor: isDark ? "#1e293b" : "#e2e8f0",
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: t("tabs.home"),
          tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="PrayerTracker"
        component={PrayerTrackerScreen}
        options={{
          title: t("tabs.tracker"),
          tabBarIcon: ({ color, size }) => <Ionicons name="checkmark-done-outline" color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Tasbih"
        component={TasbihScreen}
        options={{
          title: t("tabs.tasbih"),
          tabBarIcon: ({ color, size }) => <Ionicons name="ellipse-outline" color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Zakat"
        component={ZakatScreen}
        options={{
          title: t("tabs.zakat"),
          tabBarIcon: ({ color, size }) => <Ionicons name="calculator-outline" color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Mirath"
        component={MirathScreen}
        options={{
          title: t("tabs.mirath"),
          tabBarIcon: ({ color, size }) => <Ionicons name="pie-chart-outline" color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
  );
}
