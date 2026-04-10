import { useRefetchOnScreenFocus } from "@/hooks/useRefetchOnScreenFocus";
import { fetchCoupleByUserId } from "@/lib/queries/fetchers/couples";
import { fetchGiftsByCoupleId } from "@/lib/queries/fetchers/gifts";
import { fetchProfileByUserId } from "@/lib/queries/fetchers/profiles";
import { fetchTasksByCoupleId } from "@/lib/queries/fetchers/tasks";
import { REFETCH_INTERVAL_MS } from "@/lib/queries/constants";
import { queryKeys } from "@/lib/queries/keys";
import { useCoupleStore } from "@/store/coupleStore";
import { useGiftsStore } from "@/store/giftsStore";
import { useProfileStore } from "@/store/profileStore";
import { useTasksStore } from "@/store/tasksStore";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";

const queryOptions = {
  refetchInterval: REFETCH_INTERVAL_MS,
  refetchIntervalInBackground: false,
  staleTime: 0,
} as const;

export function useCoupleQuery(userId: string | undefined) {
  const query = useQuery({
    queryKey: queryKeys.couple(userId ?? ""),
    queryFn: () => fetchCoupleByUserId(userId!),
    enabled: Boolean(userId),
    ...queryOptions,
  });

  useEffect(() => {
    if (query.data !== undefined) {
      useCoupleStore.setState({ couple: query.data, loading: false });
    }
  }, [query.data]);

  useRefetchOnScreenFocus(query.refetch, Boolean(userId));
  return query;
}

export function useCoupleTasksQuery(coupleId: string | undefined) {
  const query = useQuery({
    queryKey: queryKeys.tasks(coupleId ?? ""),
    queryFn: () => fetchTasksByCoupleId(coupleId!),
    enabled: Boolean(coupleId),
    ...queryOptions,
  });

  useEffect(() => {
    if (query.data !== undefined) {
      useTasksStore.setState({ tasks: query.data, loading: false });
    }
  }, [query.data]);

  useEffect(() => {
    if (!coupleId) return;
    const empty = useTasksStore.getState().tasks.length === 0;
    if (query.isPending && empty) {
      useTasksStore.setState({ loading: true });
    }
  }, [query.isPending, coupleId]);

  useRefetchOnScreenFocus(query.refetch, Boolean(coupleId));
  return query;
}

export function useCoupleGiftsQuery(coupleId: string | undefined) {
  const query = useQuery({
    queryKey: queryKeys.gifts(coupleId ?? ""),
    queryFn: () => fetchGiftsByCoupleId(coupleId!),
    enabled: Boolean(coupleId),
    ...queryOptions,
  });

  useEffect(() => {
    if (query.data !== undefined) {
      useGiftsStore.setState({ gifts: query.data, loading: false });
    }
  }, [query.data]);

  useEffect(() => {
    if (!coupleId) return;
    const empty = useGiftsStore.getState().gifts.length === 0;
    if (query.isPending && empty) {
      useGiftsStore.setState({ loading: true });
    }
  }, [query.isPending, coupleId]);

  useRefetchOnScreenFocus(query.refetch, Boolean(coupleId));
  return query;
}

export function useUserProfileQuery(userId: string | undefined) {
  const query = useQuery({
    queryKey: queryKeys.profile(userId ?? ""),
    queryFn: () => fetchProfileByUserId(userId!),
    enabled: Boolean(userId),
    ...queryOptions,
  });

  useEffect(() => {
    if (query.data !== undefined) {
      useProfileStore.setState({ profile: query.data, loading: false });
    }
  }, [query.data]);

  useEffect(() => {
    if (!userId) return;
    const noProfile = useProfileStore.getState().profile === null;
    if (query.isPending && noProfile) {
      useProfileStore.setState({ loading: true });
    }
  }, [query.isPending, userId]);

  useRefetchOnScreenFocus(query.refetch, Boolean(userId));
  return query;
}

export function usePartnerProfileQuery(partnerUserId: string | null | undefined) {
  const query = useQuery({
    queryKey: queryKeys.partnerProfile(partnerUserId ?? ""),
    queryFn: () => fetchProfileByUserId(partnerUserId!),
    enabled: Boolean(partnerUserId),
    ...queryOptions,
  });

  useEffect(() => {
    if (query.data !== undefined) {
      useProfileStore.setState({ partner: query.data });
    }
  }, [query.data]);

  useRefetchOnScreenFocus(query.refetch, Boolean(partnerUserId));
  return query;
}
