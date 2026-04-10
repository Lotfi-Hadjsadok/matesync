import { SubtaskIndicator } from "@/components/tasks/SubtaskIndicator";
import { Card } from "@/components/ui/Card";
import { PointsFire } from "@/components/ui/PointsFire";
import type { Task } from "@/store/tasksStore";
import { CheckCircle, ListTodo, XCircle } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

type RecentTaskItemProps = {
  task: Task;
  onComplete?: () => void | Promise<void>;
  onReject?: () => void | Promise<void>;
};

export function RecentTaskItem({ task, onComplete, onReject }: RecentTaskItemProps) {
  const router = useRouter();
  const [actionLoading, setActionLoading] = useState<"complete" | "reject" | null>(null);

  const allSubTasksDone =
    task.sub_tasks.length === 0 || task.sub_tasks.every((s) => s.completed);

  const handleAction = async (
    type: "complete" | "reject",
    fn?: () => void | Promise<void>
  ) => {
    if (!fn) return;
    setActionLoading(type);
    try {
      await fn();
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <Card className="mb-2">
      <Pressable
        className="flex-row items-center gap-3"
        onPress={() => router.push(`/(app)/tasks/${task.id}`)}
      >
        <View className="bg-love-accent rounded-2xl p-2.5 border border-love-border/80">
          <ListTodo size={20} color="#FF4D82" />
        </View>
        <View className="flex-1">
          <Text
            className="text-love-dark text-sm"
            style={{ fontFamily: "Nunito_700Bold" }}
            numberOfLines={2}
          >
            {task.title}
          </Text>
          <View className="mt-1">
            <PointsFire value={task.points} prefix="+" size="sm" />
          </View>
          <SubtaskIndicator task={task} variant="compact" />
        </View>
      </Pressable>

      <View className="mt-3 pt-3 border-t border-love-border/80">
        {!allSubTasksDone && (
          <Text
            className="text-center text-love-text/55 text-xs mb-2"
            style={{ fontFamily: "Nunito_600SemiBold" }}
          >
            Complete all steps first
          </Text>
        )}
        <View className="flex-row gap-3">
        <Pressable
          className={`flex-1 bg-love-success rounded-full py-2.5 items-center flex-row justify-center gap-1.5 border border-green-200/80 ${
            !allSubTasksDone ? "opacity-40" : ""
          }`}
          onPress={() => handleAction("complete", onComplete)}
          disabled={actionLoading !== null || !allSubTasksDone}
        >
          {actionLoading === "complete" ? (
            <ActivityIndicator size="small" color="#4CAF50" />
          ) : (
            <CheckCircle size={16} color="#4CAF50" />
          )}
          <Text
            className="text-green-700 text-sm"
            style={{ fontFamily: "Nunito_700Bold" }}
          >
            Done
          </Text>
        </Pressable>
        <Pressable
          className="flex-1 bg-love-danger rounded-full py-2.5 items-center flex-row justify-center gap-1.5 border border-red-200/70"
          onPress={() => handleAction("reject", onReject)}
          disabled={actionLoading !== null}
        >
          {actionLoading === "reject" ? (
            <ActivityIndicator size="small" color="#EF5350" />
          ) : (
            <XCircle size={16} color="#EF5350" />
          )}
          <Text className="text-red-600 text-sm" style={{ fontFamily: "Nunito_700Bold" }}>
            Reject
          </Text>
        </Pressable>
        </View>
      </View>
    </Card>
  );
}
