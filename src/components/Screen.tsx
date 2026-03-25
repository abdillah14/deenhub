import type { ReactNode } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Props = {
  children: ReactNode;
  className?: string;
  edges?: ("top" | "right" | "bottom" | "left")[];
};

export function Screen({ children, className = "flex-1 bg-surface dark:bg-surface-dark", edges }: Props) {
  return (
    <SafeAreaView className={className} edges={edges ?? ["top", "left", "right"]}>
      <View className="flex-1">{children}</View>
    </SafeAreaView>
  );
}
