import { GiftCard } from "@/components/gifts/GiftCard";
import { FloatingActionButton } from "@/components/ui/FloatingActionButton";
import { PointsFire } from "@/components/ui/PointsFire";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import {
    useCoupleGiftsQuery,
    useUserProfileQuery,
} from "@/hooks/queries/useCoupleSyncedQueries";
import { pointsPlain } from "@/lib/pointsText";
import { useAuthStore } from "@/store/authStore";
import { useCoupleStore } from "@/store/coupleStore";
import {
    giftHasRedemptionsLeft,
    giftIsFullyConsumed,
    useGiftsStore,
    type Gift,
} from "@/store/giftsStore";
import { useProfileStore } from "@/store/profileStore";
import { useRouter } from "expo-router";
import LottieView from "lottie-react-native";
import { Award } from "lucide-react-native";
import { useCallback, useMemo, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    Text,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type RewardsTab = "pending" | "redeem";
type RedeemSubTab = "partner" | "yours";

function giftSortKey(g: Gift, userId: string | undefined): number {
  if (!userId) return 0;
  if (g.pending_requested_by && g.created_by === userId) return -300;
  if (g.pending_requested_by === userId) return -200;
  if (giftIsFullyConsumed(g)) return 100;
  return 0;
}

export default function GiftsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const session = useAuthStore((s) => s.session);
  const couple = useCoupleStore((s) => s.couple);
  const gifts = useGiftsStore((s) => s.gifts);
  const loading = useGiftsStore((s) => s.loading);
  const deleteGift = useGiftsStore((s) => s.deleteGift);
  const requestGiftRedemption = useGiftsStore((s) => s.requestGiftRedemption);
  const approveGiftRedemption = useGiftsStore((s) => s.approveGiftRedemption);
  const declineGiftRedemption = useGiftsStore((s) => s.declineGiftRedemption);
  const profile = useProfileStore((s) => s.profile);
  const celebrationRef = useRef<LottieView>(null);

  const [tab, setTab] = useState<RewardsTab>("pending");
  const [redeemSubTab, setRedeemSubTab] = useState<RedeemSubTab>("partner");

  const userId = session?.user?.id;

  const { refetch, isFetching } = useCoupleGiftsQuery(couple?.id);
  useUserProfileQuery(userId);

  const onRefresh = useCallback(() => {
    void refetch();
  }, [refetch]);

  const { pendingGifts, redeemGifts, redeemFromPartner, redeemYouOffer } =
    useMemo(() => {
      const pending = gifts
        .filter((g) => !!g.pending_requested_by)
        .sort((a, b) => giftSortKey(a, userId) - giftSortKey(b, userId));
      const redeem = gifts
        .filter((g) => !g.pending_requested_by)
        .sort((a, b) => giftSortKey(a, userId) - giftSortKey(b, userId));
      const fromPartner = redeem.filter((g) => g.created_by !== userId);
      const youOffer = redeem.filter((g) => g.created_by === userId);
      return {
        pendingGifts: pending,
        redeemGifts: redeem,
        redeemFromPartner: fromPartner,
        redeemYouOffer: youOffer,
      };
    }, [gifts, userId]);

  const listData =
    tab === "pending"
      ? pendingGifts
      : redeemSubTab === "partner"
        ? redeemFromPartner
        : redeemYouOffer;

  const handleRequestRedemption = async (giftId: string, pointsCost: number) => {
    if (!userId) return;
    if ((profile?.points ?? 0) < pointsCost) {
      Alert.alert(
        "Not enough points",
        "Keep completing tasks to earn more points!"
      );
      return;
    }

    Alert.alert(
      "Request redemption?",
      `Your partner will need to approve. If they do, ${pointsPlain(pointsCost)} points will be spent.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Send request",
          onPress: async () => {
            try {
              await requestGiftRedemption(giftId);
            } catch (e) {
              const msg =
                e instanceof Error ? e.message : "Could not send request";
              Alert.alert("Error", msg);
            }
          },
        },
      ]
    );
  };

  const handleApprove = async (giftId: string) => {
    Alert.alert(
      "Approve reward?",
      "Points will be deducted from your partner.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Approve",
          onPress: async () => {
            try {
              await approveGiftRedemption(giftId);
              celebrationRef.current?.play();
            } catch (e) {
              const msg =
                e instanceof Error ? e.message : "Could not approve reward";
              Alert.alert("Error", msg);
            }
          },
        },
      ]
    );
  };

  const handleDecline = async (giftId: string) => {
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

  const handleEditGift = (giftId: string) => {
    router.push(`/(app)/gifts/${giftId}`);
  };

  const handleDeleteGift = (gift: Gift) => {
    Alert.alert("Delete reward?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteGift(gift.id);
          } catch {
            Alert.alert("Error", "Could not delete reward");
          }
        },
      },
    ]);
  };

  const pointsBalance = profile?.points ?? 0;

  return (
    <View className="flex-1 bg-love-surface" style={{ paddingTop: insets.top }}>
      <View className="px-4 pt-3 pb-3">
        <Text
          className="text-love-dark text-2xl mb-3"
          style={{ fontFamily: "Nunito_700Bold" }}
        >
          Reward store
        </Text>

        {profile && (
          <View className="bg-white rounded-2xl border border-love-border px-4 py-4 mb-4 shadow-sm">
            <Text
              className="text-love-text/55 text-xs uppercase tracking-wider mb-1"
              style={{ fontFamily: "Nunito_600SemiBold" }}
            >
              Your balance
            </Text>
            <PointsFire value={pointsBalance} tone="dark" size="lg" />
            <Text
              className="text-love-text/60 text-sm mt-1"
              style={{ fontFamily: "Nunito_400Regular" }}
            >
              Available to spend on rewards
            </Text>
          </View>
        )}

        <SegmentedControl
          className="mb-1"
          segments={[
            { key: "pending", label: `Pending (${pendingGifts.length})` },
            { key: "redeem", label: `To redeem (${redeemGifts.length})` },
          ]}
          value={tab}
          onChange={setTab}
          variant="primary"
        />

        {tab === "redeem" && (
          <SegmentedControl
            className="mt-3 mb-1"
            segments={[
              {
                key: "partner",
                label: `From partner (${redeemFromPartner.length})`,
              },
              {
                key: "yours",
                label: `You offer (${redeemYouOffer.length})`,
              },
            ]}
            value={redeemSubTab}
            onChange={setRedeemSubTab}
            variant="secondary"
            size="sm"
          />
        )}

        <Text
          className="text-love-text/55 text-sm mt-2"
          style={{ fontFamily: "Nunito_400Regular" }}
        >
          {tab === "pending"
            ? "Approvals and requests waiting on someone"
            : redeemSubTab === "partner"
              ? "Request rewards your partner created for you"
              : "Rewards you created — your partner requests these"}
        </Text>
      </View>

      {loading && gifts.length === 0 ? (
        <View className="flex-1 bg-love-surface items-center justify-center py-20">
          <ActivityIndicator size="large" color="#FF4D82" />
        </View>
      ) : (
        <FlatList
          key={`${tab}-${tab === "redeem" ? redeemSubTab : "pending"}`}
          data={listData}
          keyExtractor={(g) => g.id}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 8,
            paddingBottom: 100,
            flexGrow: 1,
          }}
          refreshControl={
            <RefreshControl
              refreshing={isFetching}
              onRefresh={onRefresh}
              tintColor="#FF4D82"
            />
          }
          renderItem={({ item }) => {
            const isPartnerGift = item.created_by !== userId;
            const canRequest =
              isPartnerGift &&
              giftHasRedemptionsLeft(item) &&
              !item.pending_requested_by;
            const canManage =
              userId === item.created_by && item.pending_requested_by == null;
            return (
              <GiftCard
                gift={item}
                currentUserId={userId}
                canRequestRedemption={canRequest}
                hasEnoughPoints={(profile?.points ?? 0) >= item.points_cost}
                onPress={() => router.push(`/(app)/gifts/${item.id}`)}
                onRequestRedemption={() =>
                  handleRequestRedemption(item.id, item.points_cost)
                }
                onApprove={() => handleApprove(item.id)}
                onDecline={() => handleDecline(item.id)}
                onEdit={canManage ? () => handleEditGift(item.id) : undefined}
                onDelete={canManage ? () => handleDeleteGift(item) : undefined}
              />
            );
          }}
          ListEmptyComponent={
            <View className="items-center pt-14 px-6">
              <View className="bg-love-accent/80 rounded-full p-4 mb-4 border border-love-border">
                <Award size={32} color="#FF4D82" />
              </View>
              <Text
                className="text-love-dark text-base text-center mb-1"
                style={{ fontFamily: "Nunito_700Bold" }}
              >
                {tab === "pending"
                  ? "No pending activity"
                  : redeemSubTab === "partner"
                    ? "No partner rewards yet"
                    : "You have not added rewards"}
              </Text>
              <Text
                className="text-love-text/60 text-sm text-center leading-5"
                style={{ fontFamily: "Nunito_400Regular" }}
              >
                {tab === "pending"
                  ? "When someone requests a reward, it will show here."
                  : redeemSubTab === "partner"
                    ? "When your partner adds a reward for you, it will appear here."
                    : "Tap + to add a reward your partner can redeem with points."}
              </Text>
            </View>
          }
        />
      )}

      <LottieView
        ref={celebrationRef}
        source={require("@/assets/animations/celebration.json")}
        loop={false}
        style={{
          width: 200,
          height: 200,
          position: "absolute",
          top: "40%",
          alignSelf: "center",
          pointerEvents: "none",
        }}
      />

      <FloatingActionButton onPress={() => router.push("/(app)/gifts/create")} />
    </View>
  );
}
