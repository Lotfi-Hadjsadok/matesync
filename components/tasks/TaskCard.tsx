import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { SubtaskIndicator } from "@/components/tasks/SubtaskIndicator";
import type { Task } from "@/store/tasksStore";
import { CheckCircle, Clock, Pencil, RotateCcw, Trash2, XCircle } from "lucide-react-native";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useState } from "react";

type TaskCardProps = {
  task: Task;
  isAssignedToMe: boolean;
  isCreatedByMe: boolean;
  onPress?: () => void;
  onComplete?: () => void;
  onReject?: () => void;
  onDecline?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
};

const statusConfig = {
  pending: { icon: Clock, color: "#FF8FAB", label: "Pending" },
  completed: { icon: CheckCircle, color: "#4CAF50", label: "Completed" },
  rejected: { icon: XCircle, color: "#EF5350", label: "Rejected" },
};

export function TaskCard({
  task,
  isAssignedToMe,
  isCreatedByMe,
  onPress,
  onComplete,
  onReject,
  onDecline,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const config = statusConfig[task.status];
  const StatusIcon = config.icon;
  const [actionLoading, setActionLoading] = useState<"complete" | "reject" | "decline" | null>(null);

  const handleAction = async (
    type: "complete" | "reject" | "decline",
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

  const header = (
    <View className="flex-row items-start justify-between">
      <View className="flex-1 mr-3">
        <Text
          className="text-love-dark text-base mb-1 leading-6"
          style={{ fontFamily: "Nunito_700Bold" }}
        >
          {task.title}
        </Text>
        {task.description && (
          <Text
            className="text-love-text/80 text-sm mb-2 leading-5"
            style={{ fontFamily: "Nunito_400Regular" }}
            numberOfLines={3}
          >
            {task.description}
          </Text>
        )}
        <SubtaskIndicator task={task} variant="default" />
        <View className="flex-row items-center gap-1.5 mt-0.5">
          <StatusIcon size={16} color={config.color} />
          <Text
            className="text-sm"
            style={{ fontFamily: "Nunito_600SemiBold", color: config.color }}
          >
            {config.label}
          </Text>
        </View>
      </View>
      <Badge points={task.points} />
    </View>
  );

  return (
    <Card className="mb-3 overflow-hidden border-love-border/80">
      {onPress ? (
        <Pressable onPress={onPress}>{header}</Pressable>
      ) : (
        header
      )}

      {isCreatedByMe && task.status === "pending" && onEdit && onDelete && (
        <View className="flex-row gap-2 mt-3 pt-3 border-t border-love-border/70">
          <Pressable
            className="flex-1 flex-row items-center justify-center gap-2 bg-love-field rounded-xl py-2.5 border border-love-border"
            onPress={onEdit}
          >
            <Pencil size={16} color="#8B1A4A" />
            <Text
              className="text-love-dark text-sm"
              style={{ fontFamily: "Nunito_700Bold" }}
            >
              Edit
            </Text>
          </Pressable>
          <Pressable
            className="flex-1 flex-row items-center justify-center gap-2 bg-love-danger/80 rounded-xl py-2.5 border border-red-200/70"
            onPress={onDelete}
          >
            <Trash2 size={16} color="#C62828" />
            <Text
              className="text-red-800 text-sm"
              style={{ fontFamily: "Nunito_700Bold" }}
            >
              Delete
            </Text>
          </Pressable>
        </View>
      )}

      {isAssignedToMe && task.status === "pending" && (
        <View className="flex-row gap-3 mt-3 pt-3 border-t border-love-border/80">
          {task.sub_tasks.length > 0 && !task.sub_tasks.every((s) => s.completed) && (
            <Text
              className="w-full text-center text-love-text/55 text-xs mb-1 -mt-1"
              style={{ fontFamily: "Nunito_600SemiBold" }}
            >
              Complete all steps first
            </Text>
          )}
          <Pressable
            className={`flex-1 bg-love-success rounded-full py-2.5 items-center flex-row justify-center gap-1.5 border border-green-200/80 ${
              task.sub_tasks.length > 0 && !task.sub_tasks.every((s) => s.completed) ? "opacity-40" : ""
            }`}
            onPress={() => handleAction("complete", onComplete)}
            disabled={actionLoading !== null || (task.sub_tasks.length > 0 && !task.sub_tasks.every((s) => s.completed))}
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
            <Text
              className="text-red-600 text-sm"
              style={{ fontFamily: "Nunito_700Bold" }}
            >
              Reject
            </Text>
          </Pressable>
        </View>
      )}

      {isCreatedByMe && task.status === "completed" && (
        <View className="mt-3 pt-3 border-t border-love-border/80">
          <Pressable
            className="bg-love-warn rounded-full py-2.5 items-center flex-row justify-center gap-1.5 border border-love-primary/25"
            onPress={() => handleAction("decline", onDecline)}
            disabled={actionLoading !== null}
          >
            {actionLoading === "decline" ? (
              <ActivityIndicator size="small" color="#FF4D82" />
            ) : (
              <RotateCcw size={16} color="#FF4D82" />
            )}
            <Text
              className="text-love-dark text-sm"
              style={{ fontFamily: "Nunito_700Bold" }}
            >
              Decline completion
            </Text>
          </Pressable>
        </View>
      )}
    </Card>
  );
}
