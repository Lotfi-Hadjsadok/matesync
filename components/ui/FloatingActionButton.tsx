import { Pressable } from "react-native";
import { Plus } from "lucide-react-native";
import { fabShadow } from "@/lib/ui/shadows";

type FloatingActionButtonProps = {
  onPress: () => void;
  bottom?: number;
  right?: number;
};

export function FloatingActionButton({
  onPress,
  bottom = 88,
  right = 20,
}: FloatingActionButtonProps) {
  return (
    <Pressable
      className="absolute bg-love-primary rounded-full w-[56px] h-[56px] items-center justify-center active:opacity-90"
      style={[{ bottom, right }, fabShadow]}
      onPress={onPress}
    >
      <Plus size={26} color="#fff" strokeWidth={2.5} />
    </Pressable>
  );
}
