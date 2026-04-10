import { supabase } from "@/lib/supabase";

function countOrZero(count: number | null | undefined): number {
  return count ?? 0;
}

export async function fetchPendingTasksCountForUser(
  coupleId: string,
  userId: string
): Promise<number> {
  const { count, error } = await supabase
    .from("tasks")
    .select("*", { count: "exact", head: true })
    .eq("couple_id", coupleId)
    .eq("assigned_to", userId)
    .eq("status", "pending");
  if (error) throw error;
  return countOrZero(count);
}

export async function fetchCompletedTasksCountForCouple(
  coupleId: string
): Promise<number> {
  const { count, error } = await supabase
    .from("tasks")
    .select("*", { count: "exact", head: true })
    .eq("couple_id", coupleId)
    .eq("status", "completed");
  if (error) throw error;
  return countOrZero(count);
}

export async function fetchCompletedTasksCountForUser(
  coupleId: string,
  userId: string
): Promise<number> {
  const { count, error } = await supabase
    .from("tasks")
    .select("*", { count: "exact", head: true })
    .eq("couple_id", coupleId)
    .eq("assigned_to", userId)
    .eq("status", "completed");
  if (error) throw error;
  return countOrZero(count);
}

type PointsSumRow = { sum: number | null };

export async function fetchCompletedTaskPointsSumForUser(
  coupleId: string,
  userId: string
): Promise<number> {
  const { data, error } = await supabase
    .from("tasks")
    .select("points.sum()")
    .eq("couple_id", coupleId)
    .eq("assigned_to", userId)
    .eq("status", "completed")
    .maybeSingle();
  if (error) throw error;
  const row = data as PointsSumRow | null;
  return row?.sum ?? 0;
}

export async function fetchGiftsRedeemedByUserCount(
  coupleId: string,
  userId: string
): Promise<number> {
  const { count, error } = await supabase
    .from("gifts")
    .select("*", { count: "exact", head: true })
    .eq("couple_id", coupleId)
    .eq("redeemed_by", userId);
  if (error) throw error;
  return countOrZero(count);
}

export async function fetchAvailableGiftsCountForViewer(
  coupleId: string
): Promise<number> {
  const { data, error } = await supabase.rpc("count_available_gifts_for_viewer", {
    p_couple_id: coupleId,
  });
  if (error) throw error;
  const n = typeof data === "number" ? data : Number(data);
  return Number.isFinite(n) ? n : 0;
}
