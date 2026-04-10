import { Text, View } from "react-native";

type DetailRowProps = {
  icon: React.ReactNode;
  label: string;
  value: string;
  valueColor?: string;
};

export function DetailRow({ icon, label, value, valueColor }: DetailRowProps) {
  return (
    <View className="flex-row items-center gap-3 py-0.5">
      {icon}
      <View className="flex-1">
        <Text
          className="text-love-text/70 text-sm"
          style={{ fontFamily: "Nunito_400Regular" }}
        >
          {label}
        </Text>
        <Text
          className="text-love-dark text-sm mt-0.5"
          style={{
            fontFamily: "Nunito_700Bold",
            ...(valueColor ? { color: valueColor } : {}),
          }}
        >
          {value}
        </Text>
      </View>
    </View>
  );
}
