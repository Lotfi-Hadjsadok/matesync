import { useRefetchOnScreenFocus } from "@/hooks/useRefetchOnScreenFocus";
import { REFETCH_INTERVAL_MS } from "@/lib/queries/constants";
import {
  fetchAvailableGiftsCountForViewer,
  fetchCompletedTaskPointsSumForUser,
  fetchCompletedTasksCountForCouple,
  fetchCompletedTasksCountForUser,
  fetchGiftsRedeemedByUserCount,
  fetchPendingTasksCountForUser,
} from "@/lib/queries/fetchers/stats";
import { queryKeys } from "@/lib/queries/keys";
import { useQuery } from "@tanstack/react-query";

const queryOptions = {
  refetchInterval: REFETCH_INTERVAL_MS,
  refetchIntervalInBackground: false,
  staleTime: 0,
} as const;

export function usePendingTasksCountQuery(
  coupleId: string | undefined,
  userId: string | undefined
) {
  const query = useQuery({
    queryKey: queryKeys.pendingTasksCount(coupleId ?? "", userId ?? ""),
    queryFn: () => fetchPendingTasksCountForUser(coupleId!, userId!),
    enabled: Boolean(coupleId && userId),
    ...queryOptions,
  });
  useRefetchOnScreenFocus(query.refetch, Boolean(coupleId && userId));
  return query;
}

export function useCoupleCompletedTasksCountQuery(coupleId: string | undefined) {
  const query = useQuery({
    queryKey: queryKeys.coupleCompletedTasksCount(coupleId ?? ""),
    queryFn: () => fetchCompletedTasksCountForCouple(coupleId!),
    enabled: Boolean(coupleId),
    ...queryOptions,
  });
  useRefetchOnScreenFocus(query.refetch, Boolean(coupleId));
  return query;
}

export function useAvailableGiftsCountQuery(coupleId: string | undefined) {
  const query = useQuery({
    queryKey: queryKeys.availableGiftsCount(coupleId ?? ""),
    queryFn: () => fetchAvailableGiftsCountForViewer(coupleId!),
    enabled: Boolean(coupleId),
    ...queryOptions,
  });
  useRefetchOnScreenFocus(query.refetch, Boolean(coupleId));
  return query;
}

export function useUserCompletedTasksCountQuery(
  coupleId: string | undefined,
  userId: string | undefined
) {
  const query = useQuery({
    queryKey: queryKeys.userCompletedTasksCount(coupleId ?? "", userId ?? ""),
    queryFn: () => fetchCompletedTasksCountForUser(coupleId!, userId!),
    enabled: Boolean(coupleId && userId),
    ...queryOptions,
  });
  useRefetchOnScreenFocus(query.refetch, Boolean(coupleId && userId));
  return query;
}

export function useUserCompletedTaskPointsSumQuery(
  coupleId: string | undefined,
  userId: string | undefined
) {
  const query = useQuery({
    queryKey: queryKeys.userCompletedTaskPointsSum(coupleId ?? "", userId ?? ""),
    queryFn: () => fetchCompletedTaskPointsSumForUser(coupleId!, userId!),
    enabled: Boolean(coupleId && userId),
    ...queryOptions,
  });
  useRefetchOnScreenFocus(query.refetch, Boolean(coupleId && userId));
  return query;
}

export function useUserGiftsRedeemedCountQuery(
  coupleId: string | undefined,
  userId: string | undefined
) {
  const query = useQuery({
    queryKey: queryKeys.giftsRedeemedByUserCount(coupleId ?? "", userId ?? ""),
    queryFn: () => fetchGiftsRedeemedByUserCount(coupleId!, userId!),
    enabled: Boolean(coupleId && userId),
    ...queryOptions,
  });
  useRefetchOnScreenFocus(query.refetch, Boolean(coupleId && userId));
  return query;
}
