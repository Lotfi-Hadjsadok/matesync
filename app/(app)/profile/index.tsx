import { StatRow } from "@/components/profile/StatRow";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PointsFire } from "@/components/ui/PointsFire";
import {
  useUserCompletedTaskPointsSumQuery,
  useUserCompletedTasksCountQuery,
  useUserGiftsRedeemedCountQuery,
} from "@/hooks/queries/useCoupleStatsQueries";
import {
  useCoupleGiftsQuery,
  useCoupleTasksQuery,
  usePartnerProfileQuery,
  useUserProfileQuery,
} from "@/hooks/queries/useCoupleSyncedQueries";
import { partnerUserIdFor } from "@/lib/couple/partnerUserId";
import { signOutUser } from "@/lib/signOut";
import { useAuthStore } from "@/store/authStore";
import { useCoupleStore } from "@/store/coupleStore";
import { useGiftsStore } from "@/store/giftsStore";
import { useProfileStore } from "@/store/profileStore";
import { useTasksStore } from "@/store/tasksStore";
import { useRouter } from "expo-router";
import {
  Award,
  CheckCircle,
  Flame,
  Heart,
  Trophy,
} from "lucide-react-native";
import { useState } from "react";
import { Alert, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const session = useAuthStore((s) => s.session);
  const couple = useCoupleStore((s) => s.couple);
  const profile = useProfileStore((s) => s.profile);
  const partner = useProfileStore((s) => s.partner);
  const partnerId = partnerUserIdFor(couple, session?.user?.id);

  useCoupleTasksQuery(couple?.id);
  useCoupleGiftsQuery(couple?.id);
  useUserProfileQuery(session?.user?.id);
  usePartnerProfileQuery(partnerId);
  const updateProfile = useProfileStore((s) => s.updateProfile);
  const resetProfile = useProfileStore((s) => s.reset);
  const resetCouple = useCoupleStore((s) => s.reset);
  const resetTasks = useTasksStore((s) => s.reset);
  const resetGifts = useGiftsStore((s) => s.reset);
  const coupleId = couple?.id;
  const uid = session?.user?.id;

  const completedTasksQuery = useUserCompletedTasksCountQuery(coupleId, uid);
  const totalEarnedQuery = useUserCompletedTaskPointsSumQuery(coupleId, uid);
  const giftsRedeemedQuery = useUserGiftsRedeemedCountQuery(coupleId, uid);

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile?.display_name ?? "");
  const [saving, setSaving] = useState(false);

  const completedTasks = completedTasksQuery.data ?? 0;
  const totalEarned = totalEarnedQuery.data ?? 0;
  const giftsRedeemed = giftsRedeemedQuery.data ?? 0;

  const handleSaveName = async () => {
    if (!name.trim()) return;
    setSaving(true);
    await updateProfile({ display_name: name.trim() });
    setSaving(false);
    setEditing(false);
  };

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

  return (
    <View className="flex-1 bg-love-surface">
      <View
        className="px-4 pb-4 border-b border-love-border/50 bg-white"
        style={{ paddingTop: insets.top + 12 }}
      >
        <Text
          className="text-love-dark text-2xl mb-0.5"
          style={{ fontFamily: "Nunito_700Bold" }}
        >
          Profile
        </Text>
        <Text
          className="text-love-text/55 text-sm"
          style={{ fontFamily: "Nunito_400Regular" }}
        >
          You and your stats
        </Text>
      </View>

      <ScrollView
        className="flex-1 bg-love-surface"
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 14,
          paddingBottom: 16,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
      <Card className="items-center mb-4">
        <View className="bg-love-accent rounded-full w-[76px] h-[76px] items-center justify-center mb-3 border-2 border-white shadow-sm">
          <Text
            className="text-love-primary text-3xl"
            style={{ fontFamily: "Nunito_700Bold" }}
          >
            {(profile?.display_name ?? "?")[0].toUpperCase()}
          </Text>
        </View>

        {editing ? (
          <View className="w-full gap-3">
            <TextInput
              className="bg-love-field rounded-xl px-4 py-3 text-center text-love-dark text-base border border-love-border"
              style={{ fontFamily: "Nunito_700Bold" }}
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor="#A89098"
              autoFocus
            />
            <View className="flex-row gap-3">
              <View className="flex-1">
                <Button title="Save" onPress={handleSaveName} loading={saving} />
              </View>
              <View className="flex-1">
                <Button
                  title="Cancel"
                  onPress={() => {
                    setEditing(false);
                    setName(profile?.display_name ?? "");
                  }}
                  variant="outline"
                />
              </View>
            </View>
          </View>
        ) : (
          <>
            <Text
              className="text-love-dark text-xl mb-1"
              style={{ fontFamily: "Nunito_700Bold" }}
            >
              {profile?.display_name ?? "User"}
            </Text>
            <Text
              className="text-love-text/70 text-sm mb-3"
              style={{ fontFamily: "Nunito_400Regular" }}
            >
              {session?.user?.email}
            </Text>
            <Button
              title="Edit Name"
              onPress={() => {
                setName(profile?.display_name ?? "");
                setEditing(true);
              }}
              variant="ghost"
            />
          </>
        )}
      </Card>

      {partner && (
        <Card className="mb-4 flex-row items-center gap-3">
          <View className="bg-love-accent rounded-full p-2.5 border border-love-border">
            <Heart size={20} color="#FF4D82" fill="#FF4D82" />
          </View>
          <View className="flex-1">
            <Text
              className="text-love-text/70 text-sm"
              style={{ fontFamily: "Nunito_400Regular" }}
            >
              Paired with
            </Text>
            <Text
              className="text-love-dark text-base mt-0.5"
              style={{ fontFamily: "Nunito_700Bold" }}
            >
              {partner.display_name ?? "Partner"}
            </Text>
          </View>
        </Card>
      )}

      <Text
        className="text-love-ink/90 text-xs uppercase tracking-wider mb-3"
        style={{ fontFamily: "Nunito_700Bold" }}
      >
        Stats
      </Text>

      <View className="gap-2">
        <StatRow
          icon={<Flame size={18} color="#E94A7C" fill="#E94A7C" />}
          label="Current points"
          value={
            <PointsFire value={profile?.points ?? 0} tone="dark" size="md" />
          }
        />
        <StatRow
          icon={<Trophy size={18} color="#FF4D82" />}
          label="Total earned"
          value={
            <PointsFire value={totalEarned} tone="dark" suffix="total" size="md" />
          }
        />
        <StatRow
          icon={<CheckCircle size={18} color="#4CAF50" />}
          label="Tasks completed"
          value={
            <Text
              className="text-love-dark text-base"
              style={{ fontFamily: "Nunito_700Bold" }}
            >
              {completedTasks}
            </Text>
          }
        />
        <StatRow
          icon={<Award size={18} color="#FF8FAB" />}
          label="Rewards redeemed"
          value={
            <Text
              className="text-love-dark text-base"
              style={{ fontFamily: "Nunito_700Bold" }}
            >
              {giftsRedeemed}
            </Text>
          }
        />
      </View>
      </ScrollView>

      <View
        className="px-4 pt-2 border-t border-love-border/60 bg-white"
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}
      >
        <Button title="Log out" onPress={handleLogout} variant="outline" />
      </View>
    </View>
  );
}
