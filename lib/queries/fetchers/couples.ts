import { supabase } from "@/lib/supabase";
import { Couple } from "@/store/coupleStore";

export async function fetchCoupleByUserId(userId: string): Promise<Couple | null> {
  const { data } = await supabase
    .from("couples")
    .select("*")
    .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
    .in("status", ["pending", "active"])
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data ?? null;
}
