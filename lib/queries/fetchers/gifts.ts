import { supabase } from "@/lib/supabase";
import type { Gift } from "@/store/giftsStore";

export async function fetchGiftsByCoupleId(coupleId: string): Promise<Gift[]> {
  const { data } = await supabase
    .from("gifts")
    .select("*")
    .eq("couple_id", coupleId)
    .order("created_at", { ascending: false });
  return (data as Gift[]) ?? [];
}
