import { ActivityIndicator, Pressable, Text } from "react-native";

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  loading?: boolean;
  disabled?: boolean;
  className?: string;
};

const primaryLift = {
  shadowColor: "#FF4D82",
  shadowOffset: { width: 0, height: 3 },
  shadowOpacity: 0.25,
  shadowRadius: 8,
  elevation: 4,
};

export function Button({
  title,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  className = "",
}: ButtonProps) {
  const base =
    "rounded-full px-6 py-3 min-h-[44px] items-center justify-center flex-row gap-2 active:opacity-90";
  const variants = {
    primary: "bg-love-primary",
    secondary: "bg-love-secondary",
    outline: "border-2 border-love-primary bg-white",
    ghost: "bg-transparent",
  };
  const textVariants = {
    primary: "text-white",
    secondary: "text-white",
    outline: "text-love-primary",
    ghost: "text-love-primary",
  };
  const opacity = disabled || loading ? "opacity-60" : "";

  return (
    <Pressable
      className={`${base} ${variants[variant]} ${opacity} ${className}`}
      style={variant === "primary" && !disabled && !loading ? primaryLift : undefined}
      onPress={onPress}
      disabled={disabled || loading}
    >
      {loading && <ActivityIndicator size="small" color={variant === "primary" ? "#fff" : "#FF4D82"} />}
      <Text
        className={`text-sm leading-5 ${textVariants[variant]}`}
        style={{ fontFamily: "Nunito_700Bold" }}
      >
        {title}
      </Text>
    </Pressable>
  );
}
