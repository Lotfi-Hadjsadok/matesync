import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { useAuthStore } from "@/store/authStore";
import { useGiftsStore } from "@/store/giftsStore";
import { useProfileStore } from "@/store/profileStore";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Flame } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const COST_OPTIONS = [5, 10, 20, 30, 50, 75, 100];

const REDEMPTION_LIMITS: { label: string; value: number }[] = [
  { label: "Once", value: 1 },
  { label: "2×", value: 2 },
  { label: "5×", value: 5 },
  { label: "10×", value: 10 },
  { label: "Unlimited", value: -1 },
];

export default function EditGiftScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const session = useAuthStore((s) => s.session);
  const partner = useProfileStore((s) => s.partner);
  const gifts = useGiftsStore((s) => s.gifts);
  const updateGift = useGiftsStore((s) => s.updateGift);
  const deleteGift = useGiftsStore((s) => s.deleteGift);

  const gift = useMemo(() => gifts.find((g) => g.id === id), [gifts, id]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [pointsCost, setPointsCost] = useState(20);
  const [maxRedemptions, setMaxRedemptions] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!gift) return;
    setTitle(gift.title);
    setDescription(gift.description ?? "");
    setPointsCost(gift.points_cost);
    setMaxRedemptions(gift.max_redemptions);
  }, [gift]);

  const canEdit =
    gift &&
    session?.user?.id === gift.created_by &&
    gift.pending_requested_by == null;

  const handleSave = async () => {
    if (!title.trim() || !gift || !canEdit) return;
    setLoading(true);
    try {
      await updateGift(gift.id, {
        title: title.trim(),
        description: description.trim() || null,
        points_cost: pointsCost,
        max_redemptions: maxRedemptions,
      });
      router.back();
    } catch {
      Alert.alert("Error", "Could not update reward");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    if (!gift || !canEdit) return;
    Alert.alert(
      "Delete reward?",
      "This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteGift(gift.id);
              router.back();
            } catch {
              Alert.alert("Error", "Could not delete reward");
            }
          },
        },
      ]
    );
  };

  if (!gift) {
    return (
      <View className="flex-1 bg-love-surface items-center justify-center px-8">
        <Text
          className="text-love-text/70 text-center"
          style={{ fontFamily: "Nunito_600SemiBold" }}
        >
          Reward not found
        </Text>
      </View>
    );
  }

  if (!canEdit) {
    return (
      <View className="flex-1 bg-love-surface items-center justify-center px-8">
        <Text
          className="text-love-text/70 text-center"
          style={{ fontFamily: "Nunito_600SemiBold" }}
        >
          You can only edit rewards you created, and not while a redemption is pending.
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-love-surface"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View className="flex-1">
        <ScreenHeader
          paddingTop={insets.top + 10}
          onBack={() => router.back()}
          title="Edit reward"
        />

        <ScrollView
          className="flex-1 bg-love-surface"
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 14,
            paddingBottom: 16,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Card className="mb-4">
            <Text
              className="text-love-dark text-sm mb-2"
              style={{ fontFamily: "Nunito_700Bold" }}
            >
              Reward name
            </Text>
            <TextInput
              className="bg-love-field rounded-xl px-4 py-3 text-love-dark text-sm border border-love-border"
              style={{ fontFamily: "Nunito_600SemiBold" }}
              placeholder="e.g. Movie night pick"
              placeholderTextColor="#A89098"
              value={title}
              onChangeText={setTitle}
            />
          </Card>

          <Card className="mb-4">
            <Text
              className="text-love-dark text-sm mb-2"
              style={{ fontFamily: "Nunito_700Bold" }}
            >
              Description (optional)
            </Text>
            <TextInput
              className="bg-love-field rounded-xl px-4 py-3 text-love-dark text-sm border border-love-border"
              style={{
                fontFamily: "Nunito_600SemiBold",
                minHeight: 80,
                textAlignVertical: "top",
              }}
              placeholder="What does this reward include?"
              placeholderTextColor="#A89098"
              value={description}
              onChangeText={setDescription}
              multiline
            />
          </Card>

          <Card className="mb-4">
            <View className="flex-row items-center gap-1.5 mb-3">
              <Flame size={16} color="#E94A7C" fill="#E94A7C" />
              <Text
                className="text-love-dark text-sm"
                style={{ fontFamily: "Nunito_700Bold" }}
              >
                Points cost
              </Text>
            </View>
            <View className="flex-row flex-wrap gap-2">
              {COST_OPTIONS.map((c) => (
                <Pressable
                  key={c}
                  className={`rounded-full px-4 py-2 flex-row items-center gap-1.5 ${
                    pointsCost === c
                      ? "bg-love-gold"
                      : "bg-love-field border border-love-border"
                  }`}
                  onPress={() => setPointsCost(c)}
                >
                  <Flame
                    size={14}
                    color={pointsCost === c ? "#fff" : "#E94A7C"}
                    fill={pointsCost === c ? "#fff" : "#E94A7C"}
                  />
                  <Text
                    className={`text-sm ${pointsCost === c ? "text-white" : "text-love-dark"}`}
                    style={{ fontFamily: "Nunito_700Bold" }}
                  >
                    {c}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Card>

          <Card className="mb-4">
            <Text
              className="text-love-dark text-sm mb-2"
              style={{ fontFamily: "Nunito_700Bold" }}
            >
              How many times can this be redeemed?
            </Text>
            <Text
              className="text-love-text/75 text-xs mb-3 leading-4"
              style={{ fontFamily: "Nunito_400Regular" }}
            >
              For {partner?.display_name ?? "your partner"} — each approval spends their points.
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {REDEMPTION_LIMITS.map((opt) => (
                <Pressable
                  key={opt.label}
                  className={`rounded-full px-4 py-2 ${
                    maxRedemptions === opt.value
                      ? "bg-love-primary"
                      : "bg-love-field border border-love-border"
                  }`}
                  onPress={() => setMaxRedemptions(opt.value)}
                >
                  <Text
                    className={`text-sm ${maxRedemptions === opt.value ? "text-white" : "text-love-dark"}`}
                    style={{ fontFamily: "Nunito_700Bold" }}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Card>

          <Button title="Delete reward" onPress={handleDelete} variant="outline" />
        </ScrollView>

        <View
          className="px-4 pt-2 border-t border-love-border/60 bg-white"
          style={{ paddingBottom: Math.max(insets.bottom, 12) }}
        >
          <Button
            title="Save changes"
            onPress={handleSave}
            loading={loading}
            disabled={!title.trim()}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
