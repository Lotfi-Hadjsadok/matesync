import { fetchGiftsByCoupleId } from "@/lib/queries/fetchers/gifts";
import { queryKeys } from "@/lib/queries/keys";
import { queryClient } from "@/lib/queryClient";
import { supabase } from "@/lib/supabase";
import { create } from "zustand";

export type Gift = {
  id: string;
  couple_id: string;
  created_by: string;
  title: string;
  description: string | null;
  points_cost: number;
  max_redemptions: number;
  redemptions_count: number;
  pending_requested_by: string | null;
  pending_requested_at: string | null;
  redeemed_by: string | null;
  redeemed_at: string | null;
  created_at: string;
};

export function giftHasRedemptionsLeft(g: Gift): boolean {
  if (g.max_redemptions === -1) return true;
  return g.redemptions_count < g.max_redemptions;
}

export function giftIsFullyConsumed(g: Gift): boolean {
  if (g.max_redemptions === -1) return false;
  return g.redemptions_count >= g.max_redemptions;
}

type FetchOpts = { silent?: boolean };

type GiftsState = {
  gifts: Gift[];
  loading: boolean;
  fetchGifts: (coupleId: string, opts?: FetchOpts) => Promise<void>;
  createGift: (
    gift: Pick<
      Gift,
      "couple_id" | "created_by" | "title" | "description" | "points_cost" | "max_redemptions"
    >
  ) => Promise<void>;
  requestGiftRedemption: (giftId: string) => Promise<Gift>;
  approveGiftRedemption: (giftId: string) => Promise<Gift>;
  declineGiftRedemption: (giftId: string) => Promise<Gift>;
  updateGift: (
    giftId: string,
    patch: Partial<
      Pick<Gift, "title" | "description" | "points_cost" | "max_redemptions">
    >
  ) => Promise<void>;
  deleteGift: (giftId: string) => Promise<void>;
  reset: () => void;
};

function asGiftRow(data: unknown): Gift | null {
  if (!data || typeof data !== "object") return null;
  const row = data as Record<string, unknown>;
  if (typeof row.id !== "string") return null;
  return row as unknown as Gift;
}

function mergeGiftRow(gifts: Gift[], row: Gift): Gift[] {
  const idx = gifts.findIndex((g) => g.id === row.id);
  if (idx === -1) return [row, ...gifts];
  const next = [...gifts];
  next[idx] = row;
  return next;
}

export const useGiftsStore = create<GiftsState>((set, get) => ({
  gifts: [],
  loading: false,

  fetchGifts: async (coupleId, opts) => {
    if (!opts?.silent) set({ loading: true });
    const gifts = await fetchGiftsByCoupleId(coupleId);
    set((s) => ({
      gifts,
      loading: opts?.silent ? s.loading : false,
    }));
  },

  createGift: async (gift) => {
    const { data, error } = await supabase
      .from("gifts")
      .insert(gift)
      .select()
      .single();
    if (error) throw error;
    const row = asGiftRow(data);
    if (row) {
      set({ gifts: [row, ...get().gifts] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.gifts(gift.couple_id) });
    }
  },

  requestGiftRedemption: async (giftId) => {
    const { data, error } = await supabase.rpc("request_gift_redemption", {
      p_gift_id: giftId,
    });
    if (error) throw error;
    const row = asGiftRow(Array.isArray(data) ? data[0] : data);
    if (!row) throw new Error("Invalid gift response");
    set({ gifts: mergeGiftRow(get().gifts, row) });
    void queryClient.invalidateQueries({ queryKey: queryKeys.gifts(row.couple_id) });
    return row;
  },

  approveGiftRedemption: async (giftId) => {
    const { data, error } = await supabase.rpc("approve_gift_redemption", {
      p_gift_id: giftId,
    });
    if (error) throw error;
    const row = asGiftRow(Array.isArray(data) ? data[0] : data);
    if (!row) throw new Error("Invalid gift response");
    set({ gifts: mergeGiftRow(get().gifts, row) });
    void queryClient.invalidateQueries({ queryKey: queryKeys.gifts(row.couple_id) });
    void queryClient.invalidateQueries({ queryKey: ["profile"] });
    return row;
  },

  declineGiftRedemption: async (giftId) => {
    const { data, error } = await supabase.rpc("decline_gift_redemption", {
      p_gift_id: giftId,
    });
    if (error) throw error;
    const row = asGiftRow(Array.isArray(data) ? data[0] : data);
    if (!row) throw new Error("Invalid gift response");
    set({ gifts: mergeGiftRow(get().gifts, row) });
    void queryClient.invalidateQueries({ queryKey: queryKeys.gifts(row.couple_id) });
    return row;
  },

  updateGift: async (giftId, patch) => {
    const { data, error } = await supabase
      .from("gifts")
      .update(patch)
      .eq("id", giftId)
      .select()
      .single();
    if (error) throw error;
    const row = asGiftRow(data);
    if (row) {
      set({ gifts: mergeGiftRow(get().gifts, row) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.gifts(row.couple_id) });
    }
  },

  deleteGift: async (giftId) => {
    const g = get().gifts.find((x) => x.id === giftId);
    const coupleId = g?.couple_id;
    const { error } = await supabase.from("gifts").delete().eq("id", giftId);
    if (error) throw error;
    set({ gifts: get().gifts.filter((x) => x.id !== giftId) });
    if (coupleId) {
      void queryClient.invalidateQueries({ queryKey: queryKeys.gifts(coupleId) });
    }
  },

  reset: () => set({ gifts: [], loading: false }),
}));
