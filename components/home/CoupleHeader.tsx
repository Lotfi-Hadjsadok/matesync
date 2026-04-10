import { View, Text } from "react-native";
import { Heart } from "lucide-react-native";
import type { Profile } from "@/store/profileStore";

type CoupleHeaderProps = {
  profile: Profile;
  partner: Profile | null;
};

const AVATAR_SHADOW = {
  shadowColor: "#8B1A4A",
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.12,
  shadowRadius: 8,
  elevation: 3,
};

export function CoupleHeader({ profile, partner }: CoupleHeaderProps) {
  return (
    <View className="mb-6">
      <View className="flex-row items-center justify-center gap-5">
        <View className="items-center">
          <View
            className="rounded-full w-16 h-16 items-center justify-center bg-white border-[3px] border-love-accent"
            style={AVATAR_SHADOW}
          >
            <View className="bg-love-accent rounded-full w-[52px] h-[52px] items-center justify-center">
              <Text
                className="text-love-primary text-2xl"
                style={{ fontFamily: "Nunito_700Bold" }}
              >
                {(profile.display_name ?? "?")[0].toUpperCase()}
              </Text>
            </View>
          </View>
          <Text
            className="text-love-dark text-xs mt-2 max-w-[100px]"
            style={{ fontFamily: "Nunito_600SemiBold" }}
            numberOfLines={1}
          >
            {profile.display_name ?? "You"}
          </Text>
        </View>

        <View className="bg-love-accent/90 rounded-full p-2.5 border border-love-border">
          <Heart size={24} color="#FF4D82" fill="#FF4D82" />
        </View>

        <View className="items-center">
          <View
            className="rounded-full w-16 h-16 items-center justify-center bg-white border-[3px] border-love-accent"
            style={AVATAR_SHADOW}
          >
            <View className="bg-love-accent rounded-full w-[52px] h-[52px] items-center justify-center">
              <Text
                className="text-love-primary text-2xl"
                style={{ fontFamily: "Nunito_700Bold" }}
              >
                {partner ? (partner.display_name ?? "?")[0].toUpperCase() : "?"}
              </Text>
            </View>
          </View>
          <Text
            className="text-love-dark text-xs mt-2 max-w-[100px]"
            style={{ fontFamily: "Nunito_600SemiBold" }}
            numberOfLines={1}
          >
            {partner?.display_name ?? "Partner"}
          </Text>
        </View>
      </View>
    </View>
  );
}
