import { supabase } from "@/lib/supabase";
import { create } from "zustand";

export type Couple = {
  id: string;
  user1_id: string;
  user2_id: string | null;
  invite_code: string;
  status: "pending" | "active" | "dissolved";
  created_at: string;
};

type CoupleState = {
  couple: Couple | null;
  loading: boolean;
  fetchCouple: (userId: string) => Promise<void>;
  createCouple: (userId: string) => Promise<string>;
  joinCouple: (inviteCode: string) => Promise<boolean>;
  reset: () => void;
};

function generateInviteCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export const useCoupleStore = create<CoupleState>((set) => ({
  couple: null,
  loading: false,

  fetchCouple: async (userId) => {
    set({ loading: true });
    const { data } = await supabase
      .from("couples")
      .select("*")
      .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
      .in("status", ["pending", "active"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    set({ couple: data ?? null, loading: false });
  },

  createCouple: async (userId) => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.user?.id || session.user.id !== userId) {
      throw new Error("Session is not ready. Close the app and sign in again.");
    }

    for (let attempt = 0; attempt < 8; attempt++) {
      const code = generateInviteCode();
      const { data, error } = await supabase
        .from("couples")
        .insert({ user1_id: userId, invite_code: code })
        .select()
        .single();
      if (!error && data) {
        set({ couple: data });
        return code;
      }
      if (error.code === "23505") {
        continue;
      }
      throw error;
    }
    throw new Error("Could not generate a unique invite code. Try again.");
  },

  joinCouple: async (inviteCode) => {
    const { data, error } = await supabase.rpc("join_couple_by_invite", {
      p_invite_code: inviteCode.trim().toUpperCase(),
    });

    if (error || !data) return false;
    set({ couple: data as Couple });
    return true;
  },

  reset: () => set({ couple: null, loading: false }),
}));
