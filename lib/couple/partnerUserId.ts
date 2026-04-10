import type { Couple } from "@/store/coupleStore";

export function partnerUserIdFor(
  couple: Couple | null | undefined,
  currentUserId: string | undefined
): string | null {
  if (!couple || !currentUserId) return null;
  return couple.user1_id === currentUserId ? couple.user2_id : couple.user1_id;
}
