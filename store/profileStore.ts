import { fetchProfileByUserId } from "@/lib/queries/fetchers/profiles";
import { queryKeys } from "@/lib/queries/keys";
import { queryClient } from "@/lib/queryClient";
import { supabase } from "@/lib/supabase";
import { create } from "zustand";

export type Profile = {
  id: string;
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
  points: number;
  fcm_token: string | null;
  created_at: string;
};

type FetchOpts = { silent?: boolean };

type ProfileState = {
  profile: Profile | null;
  partner: Profile | null;
  loading: boolean;
  fetchProfile: (userId: string, opts?: FetchOpts) => Promise<void>;
  fetchPartner: (partnerUserId: string) => Promise<void>;
  updateProfile: (updates: Partial<Pick<Profile, "display_name" | "avatar_url">>) => Promise<void>;
  reset: () => void;
};

export const useProfileStore = create<ProfileState>((set, get) => ({
  profile: null,
  partner: null,
  loading: false,

  fetchProfile: async (userId, opts) => {
    if (!opts?.silent) set({ loading: true });
    const profile = await fetchProfileByUserId(userId);
    set((s) => ({
      profile,
      loading: opts?.silent ? s.loading : false,
    }));
  },

  fetchPartner: async (partnerUserId) => {
    const partner = await fetchProfileByUserId(partnerUserId);
    set({ partner });
  },

  updateProfile: async (updates) => {
    const profile = get().profile;
    if (!profile) return;
    const { data } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", profile.id)
      .select()
      .single();
    if (data) {
      set({ profile: data });
      void queryClient.invalidateQueries({ queryKey: queryKeys.profile(data.user_id) });
    }
  },

  reset: () => set({ profile: null, partner: null, loading: false }),
}));
