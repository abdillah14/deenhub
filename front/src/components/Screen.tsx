import type { ReactNode } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppHeader } from "./AppHeader";

type Props = {
  children: ReactNode;
  className?: string;
  edges?: ("top" | "right" | "bottom" | "left")[];
  showHeader?: boolean;
  /** Show back arrow instead of hamburger (for drawer sub-screens) */
  showBack?: boolean;
  headerTitle?: string;
  onLanguagePress?: () => void;
  onCalendarPress?: () => void;
};

export function Screen({
  children,
  className = "flex-1 bg-surface dark:bg-surface-dark",
  edges,
  showHeader = false,
  showBack = false,
  headerTitle,
  onLanguagePress,
  onCalendarPress,
}: Props) {
  return (
    <SafeAreaView className={className} edges={edges ?? ["left", "right"]}>
      <View className="flex-1">
        {showHeader && (
          <AppHeader
            title={headerTitle}
            onLanguagePress={onLanguagePress}
            onCalendarPress={onCalendarPress}
            showBack={showBack}
          />
        )}
        {children}
      </View>
    </SafeAreaView>
  );
}
