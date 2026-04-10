import { Pressable, Text, View } from "react-native";
import { segmentedShadow } from "@/lib/ui/shadows";

type Segment<T extends string> = { key: T; label: string };

type SegmentedControlProps<T extends string> = {
  segments: Segment<T>[];
  value: T;
  onChange: (key: T) => void;
  variant?: "primary" | "secondary";
  size?: "md" | "sm";
  className?: string;
};

export function SegmentedControl<T extends string>({
  segments,
  value,
  onChange,
  variant = "primary",
  size = "md",
  className = "",
}: SegmentedControlProps<T>) {
  const activePrimary = variant === "primary" ? "bg-love-primary" : "bg-love-secondary";
  const py = size === "sm" ? "py-2" : "py-2.5";
  const textSize = size === "sm" ? "text-xs" : "text-[13px]";

  return (
    <View
      className={`flex-row bg-white rounded-[14px] p-1 border border-love-border ${className}`}
      style={segmentedShadow}
    >
      {segments.map((s) => {
        const active = value === s.key;
        return (
          <Pressable
            key={s.key}
            className={`flex-1 ${py} rounded-xl items-center ${active ? activePrimary : ""}`}
            onPress={() => onChange(s.key)}
          >
            <Text
              className={`${textSize} ${active ? "text-white" : "text-love-dark"}`}
              style={{ fontFamily: "Nunito_700Bold" }}
              numberOfLines={1}
            >
              {s.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
