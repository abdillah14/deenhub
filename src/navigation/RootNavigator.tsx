import { NavigationContainer, DarkTheme, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useMemo } from "react";
import { ActivityIndicator, View } from "react-native";
import { useColorScheme } from "react-native";

import { LanguageScreen } from "../screens/LanguageScreen";
import { OnboardingScreen } from "../screens/OnboardingScreen";
import { useAppStore } from "../store/appStore";

import { MainTabs } from "./MainTabs";

export type RootStackParamList = {
  Onboarding: undefined;
  Language: undefined;
  Main: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const hydrated = useAppStore((s) => s.hydrated);
  const setupComplete = useAppStore((s) => s.setupComplete);
  const themePref = useAppStore((s) => s.themePreference);
  const scheme = useColorScheme();

  const navigationTheme = useMemo(() => {
    const dark = themePref === "system" ? scheme === "dark" : themePref === "dark";
    return dark ? DarkTheme : DefaultTheme;
  }, [scheme, themePref]);

  if (!hydrated) {
    return (
      <View className="flex-1 items-center justify-center bg-primary">
        <ActivityIndicator color="#f5f7fa" size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        screenOptions={{ headerShown: false }}
        initialRouteName={setupComplete ? "Main" : "Onboarding"}
      >
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="Language" component={LanguageScreen} />
        <Stack.Screen name="Main" component={MainTabs} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
