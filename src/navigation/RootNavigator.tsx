import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { LanguageScreen } from "../screens/LanguageScreen";
import { OnboardingScreen } from "../screens/OnboardingScreen";

import { MainTabs } from "./MainTabs";

export type RootStackParamList = {
  Onboarding: undefined;
  Language: undefined;
  Main: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

type RootStackProps = {
  /** Set from hydrated store: first screen after app knows setup state. */
  initialRouteName: "Onboarding" | "Main";
};

export function RootStack({ initialRouteName }: RootStackProps) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName={initialRouteName}>
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Language" component={LanguageScreen} />
      <Stack.Screen name="Main" component={MainTabs} />
    </Stack.Navigator>
  );
}
