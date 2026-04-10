import type { Task } from "@/store/tasksStore";
import { ListChecks } from "lucide-react-native";
import { Text, View } from "react-native";

export function subtaskCounts(task: Task): { total: number; done: number } {
  const total = task.sub_tasks.length;
  const done = task.sub_tasks.filter((s) => s.completed).length;
  return { total, done };
}

type SubtaskIndicatorProps = {
  task: Task;
  /** Full label + progress bar (cards). */
  variant?: "default" | "compact";
  showBar?: boolean;
};

export function SubtaskIndicator({
  task,
  variant = "default",
  showBar = true,
}: SubtaskIndicatorProps) {
  const { total, done } = subtaskCounts(task);
  if (total === 0) return null;
  const pct = total > 0 ? (done / total) * 100 : 0;

  if (variant === "compact") {
    return (
      <View className="flex-row items-center self-start mt-1.5 bg-love-accent/90 px-2.5 py-1 rounded-full border border-love-primary/20">
        <ListChecks size={13} color="#E94A7C" />
        <Text
          className="text-love-dark text-[11px] ml-1"
          style={{ fontFamily: "Nunito_700Bold" }}
        >
          Checklist · {done}/{total}
        </Text>
      </View>
    );
  }

  return (
    <View className="mb-2">
      <View className="flex-row items-center justify-between mb-1.5">
        <View className="flex-row items-center gap-2">
          <View className="bg-love-accent/80 rounded-lg p-1 border border-love-primary/15">
            <ListChecks size={15} color="#E94A7C" />
          </View>
          <View>
            <Text
              className="text-love-dark text-xs uppercase tracking-wider"
              style={{ fontFamily: "Nunito_700Bold" }}
            >
              Checklist
            </Text>
            <Text
              className="text-love-text/55 text-[11px] mt-0.5"
              style={{ fontFamily: "Nunito_400Regular" }}
            >
              {total} step{total === 1 ? "" : "s"} before you finish
            </Text>
          </View>
        </View>
        <View className="bg-love-field px-2.5 py-1 rounded-full border border-love-border/80">
          <Text
            className="text-love-dark text-sm"
            style={{ fontFamily: "Nunito_700Bold" }}
          >
            {done}/{total}
          </Text>
        </View>
      </View>
      {showBar && (
        <View className="h-2.5 bg-love-field rounded-full overflow-hidden border border-love-border/50">
          <View
            className="h-full bg-love-primary rounded-full"
            style={{ width: `${pct}%` }}
          />
        </View>
      )}
    </View>
  );
}
