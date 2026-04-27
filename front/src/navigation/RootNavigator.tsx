import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { HijriCalendarScreen } from "../screens/HijriCalendarScreen";
import { LanguageScreen } from "../screens/LanguageScreen";
import { OnboardingScreen } from "../screens/OnboardingScreen";
import { FocusModeScreen } from "../screens/FocusModeScreen";
import { DrawerNavigator } from "./DrawerNavigator";

export type RootStackParamList = {
  Onboarding: undefined;
  Language: undefined;
  Main: undefined;
  HijriCalendar: undefined;
  FocusMode: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

type RootStackProps = {
  initialRouteName: "Onboarding" | "Main";
};

export function RootStack({ initialRouteName }: RootStackProps) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName={initialRouteName}>
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Language" component={LanguageScreen} />
      <Stack.Screen name="Main" component={DrawerNavigator} />
      <Stack.Screen
        name="HijriCalendar"
        component={HijriCalendarScreen}
        options={{ animation: "slide_from_right" }}
      />
      <Stack.Screen
        name="FocusMode"
        component={FocusModeScreen}
        options={{ animation: "slide_from_bottom", presentation: "fullScreenModal" }}
      />
    </Stack.Navigator>
  );
}
