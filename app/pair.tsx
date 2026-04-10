import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { signOutUser } from "@/lib/signOut";
import { useAuthStore } from "@/store/authStore";
import { useCoupleStore } from "@/store/coupleStore";
import { useProfileStore } from "@/store/profileStore";
import { useTasksStore } from "@/store/tasksStore";
import { useGiftsStore } from "@/store/giftsStore";
import { Redirect, useRouter } from "expo-router";
import { Heart, Link2, UserPlus } from "lucide-react-native";
import { useState } from "react";
import { Alert, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Pair() {
  const insets = useSafeAreaInsets();
  const session = useAuthStore((s) => s.session);
  const couple = useCoupleStore((s) => s.couple);
  const createCouple = useCoupleStore((s) => s.createCouple);
  const joinCouple = useCoupleStore((s) => s.joinCouple);
  const resetProfile = useProfileStore((s) => s.reset);
  const resetCouple = useCoupleStore((s) => s.reset);
  const resetTasks = useTasksStore((s) => s.reset);
  const resetGifts = useGiftsStore((s) => s.reset);
  const router = useRouter();

  const [mode, setMode] = useState<"choose" | "join">("choose");
  const [loading, setLoading] = useState(false);
  const [inputCode, setInputCode] = useState("");

  if (!session) return <Redirect href="/" />;
  if (couple && (couple.status === "active" || couple.status === "pending")) {
    return <Redirect href="/(app)/home" />;
  }

  const handleLogout = () => {
    Alert.alert("Log out?", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out",
        style: "destructive",
        onPress: async () => {
          await signOutUser();
          resetProfile();
          resetCouple();
          resetTasks();
          resetGifts();
          router.replace("/");
        },
      },
    ]);
  };

  const handleCreate = async () => {
    setLoading(true);
    try {
      await createCouple(session.user.id);
      router.replace("/(app)/home");
    } catch (e) {
      const detail =
        e instanceof Error
          ? e.message
          : typeof e === "object" &&
              e !== null &&
              "message" in e &&
              typeof (e as { message: unknown }).message === "string"
            ? (e as { message: string }).message
            : "Could not create invite. Try again.";
      Alert.alert("Error", detail);
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    setLoading(true);
    try {
      const success = await joinCouple(inputCode);
      if (success) {
        router.replace("/(app)/home");
      } else {
        Alert.alert("Invalid code", "No matching invite found. Check the code and try again.");
      }
    } catch {
      Alert.alert("Error", "Could not join. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View
      className="flex-1 bg-love-surface px-4 pb-6"
      style={{ paddingTop: Math.max(insets.top, 16) + 8 }}
    >
      <View className="items-center mb-8">
        <View className="bg-white rounded-full p-4 mb-3 border border-love-border shadow-sm">
          <View className="bg-love-accent rounded-full p-3">
            <Heart size={36} color="#FF4D82" fill="#FF4D82" />
          </View>
        </View>
        <Text
          className="text-love-dark text-2xl text-center px-2"
          style={{ fontFamily: "Nunito_700Bold" }}
        >
          Connect with your partner
        </Text>
        <Text
          className="text-love-text/80 text-sm text-center mt-2 leading-5 px-2"
          style={{ fontFamily: "Nunito_400Regular" }}
        >
          Create an invite or enter your partner's code
        </Text>
      </View>

      {mode === "choose" && (
        <View className="gap-4">
          <Card>
            <View className="flex-row items-center gap-3 mb-4">
              <View className="bg-love-accent rounded-full p-2">
                <Link2 size={20} color="#FF4D82" />
              </View>
              <View className="flex-1">
                <Text
                  className="text-love-dark text-base"
                  style={{ fontFamily: "Nunito_700Bold" }}
                >
                  Create invite
                </Text>
                <Text
                  className="text-love-text/75 text-sm mt-1"
                  style={{ fontFamily: "Nunito_400Regular" }}
                >
                  Share a code with your partner
                </Text>
              </View>
            </View>
            <Button
              title="Generate Code"
              onPress={handleCreate}
              loading={loading}
            />
          </Card>

          <Card>
            <View className="flex-row items-center gap-3 mb-4">
              <View className="bg-love-accent rounded-full p-2">
                <UserPlus size={20} color="#FF4D82" />
              </View>
              <View className="flex-1">
                <Text
                  className="text-love-dark text-base"
                  style={{ fontFamily: "Nunito_700Bold" }}
                >
                  Join partner
                </Text>
                <Text
                  className="text-love-text/75 text-sm mt-1"
                  style={{ fontFamily: "Nunito_400Regular" }}
                >
                  Enter the code your partner shared
                </Text>
              </View>
            </View>
            <Button
              title="Enter Code"
              onPress={() => setMode("join")}
              variant="outline"
            />
          </Card>
        </View>
      )}

      {mode === "join" && (
        <Card>
          <Text
            className="text-love-dark text-lg mb-4 text-center"
            style={{ fontFamily: "Nunito_700Bold" }}
          >
            Enter invite code
          </Text>
          <TextInput
            className="bg-love-field rounded-xl px-4 py-3 text-center text-2xl tracking-widest text-love-dark mb-4 border border-love-border"
            style={{ fontFamily: "Nunito_700Bold" }}
            placeholder="ABC123"
            placeholderTextColor="#A89098"
            value={inputCode}
            onChangeText={(t) => setInputCode(t.toUpperCase())}
            maxLength={6}
            autoCapitalize="characters"
          />
          <Button
            title="Join"
            onPress={handleJoin}
            loading={loading}
            disabled={inputCode.length < 6}
          />
          <View className="mt-4">
            <Button
              title="Back"
              onPress={() => setMode("choose")}
              variant="ghost"
            />
          </View>
        </Card>
      )}

      <View className="mt-6">
        <Button title="Log out" onPress={handleLogout} variant="ghost" />
      </View>
    </View>
  );
}
