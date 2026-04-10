import { Flame } from "lucide-react-native";
import { View, Text } from "react-native";

type BadgeProps = {
  points: number;
  size?: "sm" | "md" | "lg";
};

export function Badge({ points, size = "md" }: BadgeProps) {
  const sizes = {
    sm: { container: "px-2.5 py-1 gap-1", text: "text-xs", icon: 12 },
    md: { container: "px-3 py-1.5 gap-1", text: "text-sm", icon: 14 },
    lg: { container: "px-4 py-2 gap-1.5", text: "text-lg", icon: 18 },
  };
  const s = sizes[size];

  return (
    <View
      className={`bg-love-gold/25 rounded-full flex-row items-center border border-love-gold/30 ${s.container}`}
    >
      <Flame size={s.icon} color="#E94A7C" fill="#E94A7C" />
      <Text
        className={`text-love-gold ${s.text}`}
        style={{ fontFamily: "Nunito_700Bold" }}
      >
        {points}
      </Text>
    </View>
  );
}
