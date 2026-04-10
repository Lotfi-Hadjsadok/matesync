import { Flame } from "lucide-react-native";
import { Text, View } from "react-native";

type PointsFireProps = {
  value: number;
  /** Shown after the number, e.g. "pts", "cost", "total" */
  suffix?: string;
  /** e.g. "+" for rewards */
  prefix?: string;
  size?: "sm" | "md" | "lg";
  /** reward (rose): default highlights; dark: stats / balance */
  tone?: "gold" | "dark";
};

const ICON: Record<NonNullable<PointsFireProps["size"]>, number> = {
  sm: 12,
  md: 14,
  lg: 24,
};

export function PointsFire({
  value,
  suffix,
  prefix,
  size = "md",
  tone = "gold",
}: PointsFireProps) {
  const iconSize = ICON[size];
  const flameColor = tone === "dark" ? "#FF4D82" : "#E94A7C";
  const flameFill = tone === "dark" ? "#FF4D82" : "#E94A7C";
  const textSize =
    size === "sm" ? "text-xs" : size === "lg" ? "text-3xl" : "text-sm";
  const textTone =
    tone === "dark" ? "text-love-dark" : "text-love-gold";

  return (
    <View className="flex-row items-center gap-1 flex-wrap">
      {prefix ? (
        <Text
          className={`${textTone} ${textSize}`}
          style={{ fontFamily: "Nunito_700Bold" }}
        >
          {prefix}
        </Text>
      ) : null}
      <Flame size={iconSize} color={flameColor} fill={flameFill} />
      <Text
        className={`${textTone} ${textSize}`}
        style={{ fontFamily: "Nunito_700Bold" }}
      >
        {value}
        {suffix ? ` ${suffix}` : ""}
      </Text>
    </View>
  );
}
