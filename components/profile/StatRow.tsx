import { Card } from "@/components/ui/Card";
import type { ReactNode } from "react";
import { Text, View } from "react-native";

type StatRowProps = {
  icon: ReactNode;
  label: string;
  value: ReactNode;
};

export function StatRow({ icon, label, value }: StatRowProps) {
  return (
    <Card className="flex-row items-center gap-3 py-3.5">
      <View className="bg-love-field rounded-xl p-2 border border-love-border/80">
        {icon}
      </View>
      <Text
        className="text-love-text/80 text-sm flex-1"
        style={{ fontFamily: "Nunito_400Regular" }}
      >
        {label}
      </Text>
      <View className="items-end max-w-[52%]">{value}</View>
    </Card>
  );
}
