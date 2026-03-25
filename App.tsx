import "./global.css";
import "./src/i18n";

import { useEffect } from "react";
import { View, useColorScheme } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import { RootNavigator } from "./src/navigation/RootNavigator";
import { useAppStore } from "./src/store/appStore";

export default function App() {
  const hydrate = useAppStore((s) => s.hydrate);
  const themePref = useAppStore((s) => s.themePreference);
  const systemScheme = useColorScheme();

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const dark = themePref === "dark" || (themePref === "system" && systemScheme === "dark");

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <View className={dark ? "dark flex-1" : "flex-1"}>
          <StatusBar style={dark ? "light" : "dark"} />
          <RootNavigator />
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
