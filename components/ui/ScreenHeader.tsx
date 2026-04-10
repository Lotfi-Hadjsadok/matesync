import { Pressable, Text, View, type ViewStyle } from "react-native";
import { ArrowLeft } from "lucide-react-native";
import type { ReactNode } from "react";
import { headerBarShadow } from "@/lib/ui/shadows";

type ScreenHeaderProps = {
  paddingTop: number;
  onBack: () => void;
  title: string;
  right?: ReactNode;
  style?: ViewStyle;
};

export function ScreenHeader({
  paddingTop,
  onBack,
  title,
  right,
  style,
}: ScreenHeaderProps) {
  return (
    <View
      className="flex-row items-center gap-3 px-4 pb-3 border-b border-love-border/50 bg-white"
      style={[{ paddingTop }, headerBarShadow, style]}
    >
      <Pressable
        className="bg-love-surface rounded-full p-2.5 border border-love-border active:opacity-80"
        onPress={onBack}
        hitSlop={8}
      >
        <ArrowLeft size={20} color="#8B1A4A" />
      </Pressable>
      <Text
        className="text-love-dark text-lg flex-1 min-w-0 leading-7"
        style={{ fontFamily: "Nunito_700Bold" }}
        numberOfLines={1}
      >
        {title}
      </Text>
      {right != null ? <View className="min-w-[44px] items-end">{right}</View> : null}
    </View>
  );
}
