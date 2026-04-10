import { supabase } from "@/lib/supabase";
import type { SubTask, Task } from "@/store/tasksStore";

export function normalizeTask(t: Task): Task {
  return {
    ...t,
    sub_tasks: Array.isArray(t.sub_tasks) ? (t.sub_tasks as SubTask[]) : [],
  };
}

export async function fetchTasksByCoupleId(coupleId: string): Promise<Task[]> {
  const { data } = await supabase
    .from("tasks")
    .select("*")
    .eq("couple_id", coupleId)
    .order("created_at", { ascending: false });
  return (data ?? []).map(normalizeTask);
}
