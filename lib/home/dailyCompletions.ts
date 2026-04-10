import type { Task } from "@/store/tasksStore";

export type DailyPairDatum = {
  label: string;
  you: number;
  partner: number;
};

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

function localDateKey(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function localDateKeyFromIso(iso: string): string {
  return localDateKey(new Date(iso));
}

/**
 * Last 7 calendar days, oldest first (left).
 * Counts completed tasks per day for you vs partner (by `assigned_to`).
 */
export function buildDailyCompletionsForCouple(
  tasks: Task[],
  userId: string,
  partnerId: string | null
): DailyPairDatum[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const days: { key: string; label: string }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = localDateKey(d);
    const label = d.toLocaleDateString(undefined, { weekday: "short" });
    days.push({ key, label });
  }

  const youCounts = new Map<string, number>();
  const partnerCounts = new Map<string, number>();
  for (const { key } of days) {
    youCounts.set(key, 0);
    partnerCounts.set(key, 0);
  }

  for (const t of tasks) {
    if (t.status !== "completed" || !t.completed_at) continue;
    const k = localDateKeyFromIso(t.completed_at);
    if (!youCounts.has(k) && !partnerCounts.has(k)) continue;
    if (t.assigned_to === userId) {
      youCounts.set(k, (youCounts.get(k) ?? 0) + 1);
    }
    if (partnerId && t.assigned_to === partnerId) {
      partnerCounts.set(k, (partnerCounts.get(k) ?? 0) + 1);
    }
  }

  return days.map(({ key, label }) => ({
    label,
    you: youCounts.get(key) ?? 0,
    partner: partnerId ? (partnerCounts.get(key) ?? 0) : 0,
  }));
}
