import { signInWithGoogle } from "@/lib/googleAuth";
import { useAuthStore } from "@/store/authStore";
import { useCoupleStore } from "@/store/coupleStore";
import { useProfileStore } from "@/store/profileStore";
import { Redirect } from "expo-router";
import LottieView from "lottie-react-native";
import { Heart } from "lucide-react-native";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

export default function Index() {
  const ready = useAuthStore((s) => s.ready);
  const session = useAuthStore((s) => s.session);
  const fetchProfile = useProfileStore((s) => s.fetchProfile);
  const profile = useProfileStore((s) => s.profile);
  const fetchCouple = useCoupleStore((s) => s.fetchCouple);
  const couple = useCoupleStore((s) => s.couple);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!session?.user?.id) {
      setChecked(false);
      return;
    }
    Promise.all([
      fetchProfile(session.user.id),
      fetchCouple(session.user.id),
    ]).then(() => setChecked(true));
  }, [session?.user?.id, fetchProfile, fetchCouple]);

  if (!ready) {
    return (
      <View className="flex-1 items-center justify-center bg-love-surface">
        <ActivityIndicator size="large" color="#FF4D82" />
      </View>
    );
  }

  if (
    session &&
    checked &&
    couple &&
    (couple.status === "active" || couple.status === "pending")
  ) {
    return <Redirect href="/(app)/home" />;
  }

  if (session && checked) {
    return <Redirect href="/pair" />;
  }

  if (session && !checked) {
    return (
      <View className="flex-1 items-center justify-center bg-love-surface">
        <ActivityIndicator size="large" color="#FF4D82" />
      </View>
    );
  }

  const onGooglePress = async () => {
    setMessage(null);
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Sign in failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-love-surface items-center justify-center px-8 overflow-hidden">
      <View
        className="absolute -top-24 -right-16 w-72 h-72 rounded-full bg-love-accent/50"
        pointerEvents="none"
      />
      <View
        className="absolute -bottom-32 -left-20 w-80 h-80 rounded-full bg-love-secondary/15"
        pointerEvents="none"
      />

      <View className="items-center mb-6">
        <LottieView
          source={require("@/assets/animations/hearts.json")}
          autoPlay
          loop
          style={{ width: 160, height: 160 }}
        />
      </View>

      <Text
        className="text-love-dark text-3xl text-center mb-2"
        style={{ fontFamily: "Nunito_700Bold" }}
      >
        MateSync
      </Text>
      <Text
        className="text-love-text/80 text-base text-center mb-8 leading-6 px-2"
        style={{ fontFamily: "Nunito_400Regular" }}
      >
        Tasks, points & rewards{"\n"}for you and your love
      </Text>

      <Pressable
        className={`bg-love-primary rounded-full px-8 py-3.5 flex-row items-center gap-2 w-full max-w-md justify-center min-h-[52px] active:opacity-90 ${
          loading ? "opacity-60" : ""
        }`}
        style={{
          shadowColor: "#FF4D82",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 12,
          elevation: 6,
        }}
        onPress={onGooglePress}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <Heart size={18} color="#fff" fill="#fff" />
        )}
        <Text
          className="text-white text-base"
          style={{ fontFamily: "Nunito_700Bold" }}
        >
          Continue with Google
        </Text>
      </Pressable>

      {message && (
        <Text
          className="text-red-600 text-center mt-4 text-sm px-4"
          style={{ fontFamily: "Nunito_400Regular" }}
        >
          {message}
        </Text>
      )}

      <View className="absolute bottom-8">
        <Text
          className="text-love-text/45 text-sm text-center"
          style={{ fontFamily: "Nunito_400Regular" }}
        >
          Made with love
        </Text>
      </View>
    </View>
  );
}
