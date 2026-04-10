import { View } from "react-native";
import type { ReactNode } from "react";
import { cardShadow } from "@/lib/ui/shadows";

type CardProps = {
  children: ReactNode;
  className?: string;
};

export function Card({ children, className = "" }: CardProps) {
  return (
    <View
      className={`bg-white rounded-2xl p-4 border border-love-border/90 ${className}`}
      style={cardShadow}
    >
      {children}
    </View>
  );
}
