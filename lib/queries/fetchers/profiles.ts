import { supabase } from "@/lib/supabase";
import type { Profile } from "@/store/profileStore";

export async function fetchProfileByUserId(
  userId: string
): Promise<Profile | null> {
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", userId)
    .single();
  return data ?? null;
}
