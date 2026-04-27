import "./global.css";
import "./src/i18n";

import { NavigationContainer, DarkTheme, DefaultTheme } from "@react-navigation/native";
import { useEffect, useMemo } from "react";
import { ActivityIndicator, View, useColorScheme } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import { RootStack } from "./src/navigation/RootNavigator";
import { useAppStore } from "./src/store/appStore";

export default function App() {
  const hydrate = useAppStore((s) => s.hydrate);
  const hydrated = useAppStore((s) => s.hydrated);
  const setupComplete = useAppStore((s) => s.setupComplete);
  const themePref = useAppStore((s) => s.themePreference);
  const systemScheme = useColorScheme();

  const navigationTheme = useMemo(() => {
    const dark = themePref === "system" ? systemScheme === "dark" : themePref === "dark";
    return dark ? DarkTheme : DefaultTheme;
  }, [systemScheme, themePref]);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const dark = themePref === "dark" || (themePref === "system" && systemScheme === "dark");

  if (!hydrated) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <View className={dark ? "dark flex-1" : "flex-1"}>
            <View className="flex-1 items-center justify-center bg-primary">
              <ActivityIndicator color="#f5f7fa" size="large" />
            </View>
          </View>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <View className={dark ? "dark flex-1" : "flex-1"}>
          <StatusBar style={dark ? "light" : "dark"} />
          <NavigationContainer theme={navigationTheme}>
            <RootStack initialRouteName={setupComplete ? "Main" : "Onboarding"} />
          </NavigationContainer>
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
