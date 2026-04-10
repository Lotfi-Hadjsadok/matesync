import { View, Text, Pressable } from "react-native";
import { Card } from "@/components/ui/Card";
import { Award, Pencil, Trash2 } from "lucide-react-native";
import { PointsFire } from "@/components/ui/PointsFire";
import type { Gift as GiftType } from "@/store/giftsStore";
import { giftHasRedemptionsLeft, giftIsFullyConsumed } from "@/store/giftsStore";

type GiftCardProps = {
  gift: GiftType;
  currentUserId?: string;
  canRequestRedemption: boolean;
  hasEnoughPoints: boolean;
  /** Opens reward detail when tapping the header (title, description, points). */
  onPress?: () => void;
  onRequestRedemption?: () => void;
  onApprove?: () => void;
  onDecline?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
};

function usesLabel(gift: GiftType): string {
  if (gift.max_redemptions === -1) {
    return gift.redemptions_count > 0
      ? `${gift.redemptions_count} redeemed · unlimited`
      : "Unlimited uses";
  }
  return `${gift.redemptions_count} / ${gift.max_redemptions} uses`;
}

export function GiftCard({
  gift,
  currentUserId,
  canRequestRedemption,
  hasEnoughPoints,
  onPress,
  onRequestRedemption,
  onApprove,
  onDecline,
  onEdit,
  onDelete,
}: GiftCardProps) {
  const pending = !!gift.pending_requested_by;
  const isCreator = currentUserId === gift.created_by;
  const iRequested = pending && gift.pending_requested_by === currentUserId;
  const consumed = giftIsFullyConsumed(gift);
  const hasUsesLeft = giftHasRedemptionsLeft(gift);

  const header = (
    <View className="flex-row items-start gap-3">
      <View className="bg-love-field rounded-2xl p-3 border border-love-border/90">
        <Award size={22} color="#FF4D82" />
      </View>
      <View className="flex-1">
        <Text
          className="text-love-dark text-base mb-1 leading-6"
          style={{ fontFamily: "Nunito_700Bold" }}
        >
          {gift.title}
        </Text>
        {gift.description && (
          <Text
            className="text-love-text/80 text-sm mb-2 leading-5"
            style={{ fontFamily: "Nunito_400Regular" }}
          >
            {gift.description}
          </Text>
        )}
        <View className="flex-row flex-wrap items-center gap-x-2 gap-y-1">
          <PointsFire value={gift.points_cost} suffix="cost" size="sm" />
          <Text
            className="text-love-text/70 text-sm"
            style={{ fontFamily: "Nunito_600SemiBold" }}
          >
            {usesLabel(gift)}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <Card className={`mb-3 ${consumed && !pending ? "opacity-60" : ""}`}>
      {onPress ? <Pressable onPress={onPress}>{header}</Pressable> : header}

      {onEdit && onDelete && (
        <View className="flex-row gap-2 mt-2">
          <Pressable
            className="flex-1 flex-row items-center justify-center gap-2 bg-love-field rounded-xl py-2.5 border border-love-border"
            onPress={onEdit}
          >
            <Pencil size={16} color="#8B1A4A" />
            <Text
              className="text-love-dark text-sm"
              style={{ fontFamily: "Nunito_700Bold" }}
            >
              Edit
            </Text>
          </Pressable>
          <Pressable
            className="flex-1 flex-row items-center justify-center gap-2 bg-love-danger/80 rounded-xl py-2.5 border border-red-200/70"
            onPress={onDelete}
          >
            <Trash2 size={16} color="#C62828" />
            <Text
              className="text-red-700 text-sm"
              style={{ fontFamily: "Nunito_700Bold" }}
            >
              Delete
            </Text>
          </Pressable>
        </View>
      )}

      {pending && isCreator && (
        <View className="mt-3 pt-3 border-t border-love-border gap-2">
          <Text
            className="text-love-dark text-sm text-center mb-0.5"
            style={{ fontFamily: "Nunito_600SemiBold" }}
          >
            Partner asked to redeem this reward
          </Text>
          <View className="flex-row gap-2">
            <Pressable
              className="flex-1 bg-love-field rounded-full py-2.5 items-center"
              onPress={onDecline}
            >
              <Text
                className="text-love-dark text-sm"
                style={{ fontFamily: "Nunito_700Bold" }}
              >
                Decline
              </Text>
            </Pressable>
            <Pressable
              className="flex-1 bg-love-primary rounded-full py-2.5 items-center"
              onPress={onApprove}
            >
              <Text
                className="text-white text-sm"
                style={{ fontFamily: "Nunito_700Bold" }}
              >
                Approve
              </Text>
            </Pressable>
          </View>
        </View>
      )}

      {pending && iRequested && (
        <View className="mt-3 pt-3 border-t border-love-border items-center">
          <Text
            className="text-love-dark text-sm"
            style={{ fontFamily: "Nunito_600SemiBold" }}
          >
            Waiting for your partner to approve…
          </Text>
        </View>
      )}

      {!pending && consumed && gift.redemptions_count > 0 && (
        <View className="mt-3 pt-3 border-t border-love-border items-center">
          <Text
            className="text-love-text/70 text-sm"
            style={{ fontFamily: "Nunito_600SemiBold" }}
          >
            Fully redeemed
          </Text>
        </View>
      )}

      {!pending && canRequestRedemption && hasUsesLeft && (
        <Pressable
          className={`mt-3 pt-3 border-t border-love-border items-center rounded-full py-2.5 ${
            hasEnoughPoints ? "bg-love-primary" : "bg-love-field"
          }`}
          onPress={onRequestRedemption}
          disabled={!hasEnoughPoints}
        >
          <Text
            className={`text-sm ${hasEnoughPoints ? "text-white" : "text-love-text/60"}`}
            style={{ fontFamily: "Nunito_700Bold" }}
          >
            {hasEnoughPoints ? "Request redemption" : "Not enough points"}
          </Text>
        </Pressable>
      )}

      {!pending && isCreator && hasUsesLeft && !canRequestRedemption && (
        <View className="mt-3 pt-3 border-t border-love-border">
          <Text
            className="text-love-text/70 text-sm text-center"
            style={{ fontFamily: "Nunito_600SemiBold" }}
          >
            Your partner can request this reward
          </Text>
        </View>
      )}
    </Card>
  );
}
