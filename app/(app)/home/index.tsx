import { GiftCard } from "@/components/gifts/GiftCard";
import { CoupleHeader } from "@/components/home/CoupleHeader";
import { DailyTasksChart } from "@/components/home/DailyTasksChart";
import { RecentTaskItem } from "@/components/home/RecentTaskItem";
import { Card } from "@/components/ui/Card";
import {
    useCoupleGiftsQuery,
    useCoupleTasksQuery,
    usePartnerProfileQuery,
    useUserProfileQuery,
} from "@/hooks/queries/useCoupleSyncedQueries";
import { partnerUserIdFor } from "@/lib/couple/partnerUserId";
import { useAuthStore } from "@/store/authStore";
import { useCoupleStore } from "@/store/coupleStore";
import {
    giftHasRedemptionsLeft,
    useGiftsStore,
} from "@/store/giftsStore";
import { useProfileStore } from "@/store/profileStore";
import { useTasksStore } from "@/store/tasksStore";
import { useRouter } from "expo-router";
import { Award, Link2, TrendingUp } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type HomeTab = "tasks" | "rewards";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const session = useAuthStore((s) => s.session);
  const profile = useProfileStore((s) => s.profile);
  const partner = useProfileStore((s) => s.partner);
  const couple = useCoupleStore((s) => s.couple);
  const tasks = useTasksStore((s) => s.tasks);
  const completeTask = useTasksStore((s) => s.completeTask);
  const rejectTask = useTasksStore((s) => s.rejectTask);
  const gifts = useGiftsStore((s) => s.gifts);
  const approveGiftRedemption = useGiftsStore((s) => s.approveGiftRedemption);
  const declineGiftRedemption = useGiftsStore((s) => s.declineGiftRedemption);

  const [homeTab, setHomeTab] = useState<HomeTab>("tasks");

  const partnerId = partnerUserIdFor(couple, session?.user?.id);
  const coupleId = couple?.id;
  const uid = session?.user?.id;

  useCoupleTasksQuery(coupleId);
  useCoupleGiftsQuery(coupleId);
  useUserProfileQuery(uid);
  usePartnerProfileQuery(partnerId);

  const myPendingTasks = tasks.filter(
    (t) => t.assigned_to === uid && t.status === "pending"
  );

  const pendingRewardsToApprove = useMemo(() => {
    if (!uid) return [];
    return gifts.filter(
      (g) =>
        !!g.pending_requested_by &&
        g.created_by === uid &&
        giftHasRedemptionsLeft(g)
    );
  }, [gifts, uid]);

  const handleApprove = (giftId: string) => {
    Alert.alert("Approve reward?", "Points will be deducted from your partner.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Approve",
        onPress: async () => {
          try {
            await approveGiftRedemption(giftId);
          } catch (e) {
            const msg =
              e instanceof Error ? e.message : "Could not approve reward";
            Alert.alert("Error", msg);
          }
        },
      },
    ]);
  };

  const handleDecline = (giftId: string) => {
    Alert.alert("Decline request?", undefined, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Decline",
        style: "destructive",
        onPress: async () => {
          try {
            await declineGiftRedemption(giftId);
          } catch (e) {
            const msg =
              e instanceof Error ? e.message : "Could not decline request";
            Alert.alert("Error", msg);
          }
        },
      },
    ]);
  };

  return (
    <ScrollView
      className="flex-1 bg-love-surface"
      contentInsetAdjustmentBehavior="never"
      contentContainerStyle={{
        paddingTop: insets.top + 8,
        paddingBottom: 32,
        paddingHorizontal: 18,
      }}
    >
      {profile && <CoupleHeader profile={profile} partner={partner} />}

      {couple?.status === "pending" && (
        <Card className="mb-4 border-2 border-love-primary/25">
          <View className="flex-row items-center gap-3 mb-3">
            <View className="bg-love-accent rounded-full p-2">
              <Link2 size={20} color="#FF4D82" />
            </View>
            <View className="flex-1">
              <Text
                className="text-love-dark text-base"
                style={{ fontFamily: "Nunito_700Bold" }}
              >
                Share your invite code
              </Text>
              <Text
                className="text-love-text/75 text-sm mt-1"
                style={{ fontFamily: "Nunito_400Regular" }}
              >
                Your partner enters this on their device to connect
              </Text>
            </View>
          </View>
          <View className="bg-love-field rounded-xl px-4 py-3 items-center border border-love-border">
            <Text
              className="text-love-primary text-3xl tracking-widest"
              style={{ fontFamily: "Nunito_700Bold" }}
              selectable
            >
              {couple.invite_code}
            </Text>
          </View>
        </Card>
      )}

      {profile && uid && (
        <DailyTasksChart
          tasks={tasks}
          userId={uid}
          partnerId={partnerId}
          myPoints={profile.points}
          partnerPoints={partner?.points ?? 0}
          myName={profile.display_name ?? "You"}
          partnerName={partner?.display_name ?? "Partner"}
        />
      )}

      <View
        className="flex-row bg-white rounded-[14px] p-1 mb-4 border border-love-border"
        style={{
          shadowColor: "#2D1A22",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.05,
          shadowRadius: 12,
          elevation: 2,
        }}
      >
        <Pressable
          className={`flex-1 py-3 rounded-xl items-center ${
            homeTab === "tasks" ? "bg-love-primary" : ""
          }`}
          onPress={() => setHomeTab("tasks")}
        >
          <Text
            className={`text-[13px] ${homeTab === "tasks" ? "text-white" : "text-love-dark"}`}
            style={{ fontFamily: "Nunito_700Bold" }}
          >
            Tasks ({myPendingTasks.length})
          </Text>
        </Pressable>
        <Pressable
          className={`flex-1 py-3 rounded-xl items-center ${
            homeTab === "rewards" ? "bg-love-primary" : ""
          }`}
          onPress={() => setHomeTab("rewards")}
        >
          <Text
            className={`text-[13px] ${homeTab === "rewards" ? "text-white" : "text-love-dark"}`}
            style={{ fontFamily: "Nunito_700Bold" }}
          >
            Rewards ({pendingRewardsToApprove.length})
          </Text>
        </Pressable>
      </View>

      {homeTab === "tasks" && (
        <>
          {myPendingTasks.length > 0 && (
            <View className="mb-2">
              {myPendingTasks.map((task) => (
                <RecentTaskItem
                  key={task.id}
                  task={task}
                  onComplete={() => completeTask(task.id)}
                  onReject={() => rejectTask(task.id)}
                />
              ))}
            </View>
          )}

          {myPendingTasks.length === 0 && (
            <Card className="items-center py-10 px-4 mb-2">
              <View className="bg-love-accent/90 rounded-full p-4 mb-3 border border-love-border">
                <TrendingUp size={28} color="#FF4D82" />
              </View>
              <Text
                className="text-love-dark text-base mb-1"
                style={{ fontFamily: "Nunito_700Bold" }}
              >
                All caught up
              </Text>
              <Text
                className="text-love-text/65 text-sm text-center leading-5"
                style={{ fontFamily: "Nunito_400Regular" }}
              >
                No pending tasks right now
              </Text>
            </Card>
          )}
        </>
      )}

      {homeTab === "rewards" && (
        <>
          {pendingRewardsToApprove.length > 0 ? (
            <View className="mb-2">
              {pendingRewardsToApprove.map((item) => (
                <GiftCard
                  key={item.id}
                  gift={item}
                  currentUserId={uid}
                  canRequestRedemption={false}
                  hasEnoughPoints={false}
                  onPress={() => router.push(`/(app)/gifts/${item.id}`)}
                  onApprove={() => handleApprove(item.id)}
                  onDecline={() => handleDecline(item.id)}
                />
              ))}
            </View>
          ) : (
            <Card className="items-center py-10 px-4">
              <View className="bg-love-gold/20 rounded-full p-4 mb-3 border border-love-gold/30">
                <Award size={28} color="#E94A7C" />
              </View>
              <Text
                className="text-love-dark text-base mb-1"
                style={{ fontFamily: "Nunito_700Bold" }}
              >
                Nothing to approve
              </Text>
              <Text
                className="text-love-text/65 text-sm text-center leading-5"
                style={{ fontFamily: "Nunito_400Regular" }}
              >
                No reward requests from your partner
              </Text>
            </Card>
          )}
        </>
      )}
    </ScrollView>
  );
}
