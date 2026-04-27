import { Ionicons } from "@expo/vector-icons";
import { useNavigation, DrawerActions } from "@react-navigation/native";
import { Text, View, Pressable, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAppStore } from "../store/appStore";

type Props = {
  title?: string;
  onLanguagePress?: () => void;
  onCalendarPress?: () => void;
  /** When true, shows a back arrow instead of the hamburger menu */
  showBack?: boolean;
};

export function AppHeader({ title = "DeenHub", onLanguagePress, onCalendarPress, showBack = false }: Props) {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const themePref = useAppStore((s) => s.themePreference);
  const isDark = themePref === "system" ? scheme === "dark" : themePref === "dark";

  const iconColor = isDark ? "#e2e8f0" : "#1e3a5f";

  const onLeftPress = () => {
    if (showBack) {
      navigation.goBack();
    } else {
      navigation.dispatch(DrawerActions.openDrawer());
    }
  };

  return (
    <View
      style={{ paddingTop: insets.top + 8 }}
      className="flex-row items-center justify-between px-5 pb-3 bg-white dark:bg-slate-950"
    >
      <Pressable
        onPress={onLeftPress}
        className="h-9 w-9 items-center justify-center active:opacity-70"
        accessibilityRole="button"
        accessibilityLabel={showBack ? "Go back" : "Open menu"}
      >
        <Ionicons name={showBack ? "arrow-back" : "menu"} size={24} color={iconColor} />
      </Pressable>

      <Text className="text-[17px] font-bold text-green-700 dark:text-green-400">
        {title}
      </Text>

      {/* Right side: calendar icon, language icon, or empty spacer */}
      {onCalendarPress ? (
        <Pressable
          onPress={onCalendarPress}
          className="h-9 w-9 items-center justify-center active:opacity-70"
          accessibilityRole="button"
          accessibilityLabel="Open Islamic Calendar"
        >
          <Ionicons name="calendar-outline" size={24} color={iconColor} />
        </Pressable>
      ) : onLanguagePress ? (
        <Pressable
          onPress={onLanguagePress}
          className="h-9 w-9 items-center justify-center active:opacity-70"
          accessibilityRole="button"
          accessibilityLabel="Change language"
        >
          <Ionicons name="language" size={24} color={iconColor} />
        </Pressable>
      ) : (
        <View className="h-9 w-9" />
      )}
    </View>
  );
}
