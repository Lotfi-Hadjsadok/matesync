import { Card } from "@/components/ui/Card";
import { Text, View } from "react-native";

type StatCardProps = {
  icon: React.ReactNode;
  label: string;
  value: number;
};

export function StatCard({ icon, label, value }: StatCardProps) {
  return (
    <Card className="flex-1 items-center py-5 px-2">
      {icon}
      <Text
        className="text-love-dark text-2xl mt-2"
        style={{ fontFamily: "Nunito_700Bold" }}
      >
        {value}
      </Text>
      <Text
        className="text-love-text/70 text-sm mt-1 text-center"
        style={{ fontFamily: "Nunito_600SemiBold" }}
      >
        {label}
      </Text>
    </Card>
  );
}
