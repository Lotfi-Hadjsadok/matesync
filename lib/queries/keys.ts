export const queryKeys = {
  couple: (userId: string) => ["couple", userId] as const,
  tasks: (coupleId: string) => ["tasks", coupleId] as const,
  gifts: (coupleId: string) => ["gifts", coupleId] as const,
  profile: (userId: string) => ["profile", userId] as const,
  partnerProfile: (partnerUserId: string) =>
    ["profile", "partner", partnerUserId] as const,
  pendingTasksCount: (coupleId: string, userId: string) =>
    ["tasks", coupleId, "stats", "pending", userId] as const,
  coupleCompletedTasksCount: (coupleId: string) =>
    ["tasks", coupleId, "stats", "completed-couple"] as const,
  userCompletedTasksCount: (coupleId: string, userId: string) =>
    ["tasks", coupleId, "stats", "user-completed", userId] as const,
  userCompletedTaskPointsSum: (coupleId: string, userId: string) =>
    ["tasks", coupleId, "stats", "user-points-sum", userId] as const,
  availableGiftsCount: (coupleId: string) =>
    ["gifts", coupleId, "stats", "available"] as const,
  giftsRedeemedByUserCount: (coupleId: string, userId: string) =>
    ["gifts", coupleId, "stats", "redeemed-by", userId] as const,
};
