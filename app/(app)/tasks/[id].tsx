import { DetailRow } from "@/components/tasks/DetailRow";
import { SubtaskIndicator } from "@/components/tasks/SubtaskIndicator";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import {
    useCoupleTasksQuery,
    useUserProfileQuery,
} from "@/hooks/queries/useCoupleSyncedQueries";
import { useAuthStore } from "@/store/authStore";
import { useCoupleStore } from "@/store/coupleStore";
import { useProfileStore } from "@/store/profileStore";
import { useTasksStore, type SubTask } from "@/store/tasksStore";
import { useLocalSearchParams, useRouter } from "expo-router";
import LottieView from "lottie-react-native";
import {
    Calendar,
    CheckCircle,
    CheckSquare,
    Clock,
    RotateCcw,
    Square,
    User,
} from "lucide-react-native";
import { useMemo, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    Text,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TaskDetailScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const session = useAuthStore((s) => s.session);
  const couple = useCoupleStore((s) => s.couple);
  const tasks = useTasksStore((s) => s.tasks);
  const completeTask = useTasksStore((s) => s.completeTask);
  const rejectTask = useTasksStore((s) => s.rejectTask);
  const declineTask = useTasksStore((s) => s.declineTask);
  const updateSubTasks = useTasksStore((s) => s.updateSubTasks);
  const deleteTask = useTasksStore((s) => s.deleteTask);
  const profile = useProfileStore((s) => s.profile);
  const partner = useProfileStore((s) => s.partner);

  useCoupleTasksQuery(couple?.id);
  useUserProfileQuery(session?.user?.id);

  const [celebrating, setCelebrating] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const task = useMemo(() => tasks.find((t) => t.id === id), [tasks, id]);
  const isAssignedToMe = task?.assigned_to === session?.user?.id;
  const isCreatedByMe = task?.created_by === session?.user?.id;

  const creatorName =
    task?.created_by === session?.user?.id
      ? profile?.display_name ?? "You"
      : partner?.display_name ?? "Partner";
  const assigneeName =
    task?.assigned_to === session?.user?.id
      ? profile?.display_name ?? "You"
      : partner?.display_name ?? "Partner";

  const allSubTasksDone =
    task?.sub_tasks.length === 0 || task?.sub_tasks.every((s) => s.completed);

  const handleComplete = async () => {
    if (!task) return;
    setActionLoading("complete");
    try {
      await completeTask(task.id);
      setCelebrating(true);
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async () => {
    if (!task) return;
    setActionLoading("reject");
    try {
      await rejectTask(task.id);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDecline = async () => {
    if (!task) return;
    setActionLoading("decline");
    try {
      await declineTask(task.id);
    } finally {
      setActionLoading(null);
    }
  };

  const handleToggleSubTask = async (subTask: SubTask) => {
    if (!task) return;
    const updated = task.sub_tasks.map((s) =>
      s.id === subTask.id ? { ...s, completed: !s.completed } : s
    );
    await updateSubTasks(task.id, updated);
  };

  if (!task) {
    return (
      <View className="flex-1 bg-love-surface items-center justify-center px-8">
        <Text
          className="text-love-text/70 text-lg text-center"
          style={{ fontFamily: "Nunito_600SemiBold" }}
        >
          Task not found
        </Text>
      </View>
    );
  }

  const statusColor = {
    pending: "#FF8FAB",
    completed: "#4CAF50",
    rejected: "#EF5350",
  }[task.status];

  const showAssigneeActions = isAssignedToMe && task.status === "pending";
  const showCreatorDecline = isCreatedByMe && task.status === "completed";
  const showCreatorManage = isCreatedByMe && task.status === "pending";

  const handleDeleteTask = () => {
    if (!task) return;
    Alert.alert("Delete task?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteTask(task.id);
            router.back();
          } catch {
            Alert.alert("Error", "Could not delete task");
          }
        },
      },
    ]);
  };

  return (
    <View className="flex-1 bg-love-surface">
      <ScreenHeader
        paddingTop={insets.top + 10}
        onBack={() => router.back()}
        title={task.title}
        right={<Badge points={task.points} size="lg" />}
      />

      <ScrollView
        className="flex-1 bg-love-surface"
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 14,
          paddingBottom: 16,
        }}
        showsVerticalScrollIndicator={false}
      >
      {task.description ? (
        <Card className="mb-4 border-love-border/80 overflow-hidden">
          <Text
            className="text-love-text/80 text-sm leading-5"
            style={{ fontFamily: "Nunito_400Regular" }}
          >
            {task.description}
          </Text>
        </Card>
      ) : null}

      {task.sub_tasks.length > 0 && (
        <Card className="mb-4 border-love-border/80 overflow-hidden">
          <SubtaskIndicator task={task} variant="default" />
          <Text
            className="text-love-text/55 text-xs mb-4 leading-4"
            style={{ fontFamily: "Nunito_400Regular" }}
          >
            {isAssignedToMe && task.status === "pending"
              ? "Tap each step as you go — your partner sees your progress."
              : "These steps are part of this task."}
          </Text>
          <View className="gap-2">
            {task.sub_tasks.map((subTask, index) => (
              <Pressable
                key={subTask.id}
                className={`flex-row items-center gap-3 px-3 py-3 rounded-2xl border ${
                  subTask.completed
                    ? "bg-love-success/50 border-green-200/60"
                    : "bg-love-field border-love-border/80"
                }`}
                onPress={() => isAssignedToMe && handleToggleSubTask(subTask)}
                disabled={!isAssignedToMe || task.status !== "pending"}
              >
                <View
                  className={`w-7 h-7 rounded-lg items-center justify-center border ${
                    subTask.completed
                      ? "bg-white border-green-300/80"
                      : "bg-white border-love-border"
                  }`}
                >
                  {subTask.completed ? (
                    <CheckSquare size={18} color="#2E7D32" />
                  ) : (
                    <Square size={18} color="#FF8FAB" />
                  )}
                </View>
                <View className="flex-1">
                  <Text
                    className="text-love-text/45 text-[10px] uppercase tracking-wider mb-0.5"
                    style={{ fontFamily: "Nunito_600SemiBold" }}
                  >
                    Step {index + 1}
                  </Text>
                  <Text
                    className={`text-sm leading-5 ${
                      subTask.completed ? "line-through text-love-text/50" : "text-love-dark"
                    }`}
                    style={{ fontFamily: "Nunito_600SemiBold" }}
                  >
                    {subTask.text}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        </Card>
      )}

      <Card className="mb-4">
        <View className="gap-3">
          <DetailRow
            icon={<User size={18} color="#FF4D82" />}
            label="Created by"
            value={creatorName}
          />
          <DetailRow
            icon={<User size={18} color="#FF8FAB" />}
            label="Assigned to"
            value={assigneeName}
          />
          <DetailRow
            icon={<Clock size={18} color={statusColor} />}
            label="Status"
            value={task.status.charAt(0).toUpperCase() + task.status.slice(1)}
            valueColor={statusColor}
          />
          <DetailRow
            icon={<Calendar size={18} color="#8B1A4A" />}
            label="Created"
            value={new Date(task.created_at).toLocaleDateString()}
          />
          {task.completed_at && (
            <DetailRow
              icon={<CheckCircle size={18} color="#4CAF50" />}
              label="Completed"
              value={new Date(task.completed_at).toLocaleDateString()}
            />
          )}
        </View>
      </Card>
      </ScrollView>

      {(showAssigneeActions || showCreatorDecline || showCreatorManage) && (
        <View
          className="px-4 pt-2 border-t border-love-border/60 bg-white"
          style={{ paddingBottom: Math.max(insets.bottom, 12) }}
        >
          {showCreatorManage && (
            <View className="gap-2 mb-2">
              <Button
                title="Edit task"
                onPress={() => router.push(`/(app)/tasks/edit/${task.id}`)}
              />
              <Button variant="outline" title="Delete task" onPress={handleDeleteTask} />
            </View>
          )}
          {showAssigneeActions && (
            <View className="gap-2">
              {!allSubTasksDone && (
                <Text
                  className="text-center text-love-text/55 text-xs"
                  style={{ fontFamily: "Nunito_600SemiBold" }}
                >
                  Complete all checklist steps to mark as done
                </Text>
              )}
              <Button
                title="Mark as Done"
                onPress={handleComplete}
                loading={actionLoading === "complete"}
                disabled={actionLoading !== null || !allSubTasksDone}
              />
              <Button
                title="Reject Task"
                onPress={handleReject}
                variant="outline"
                loading={actionLoading === "reject"}
                disabled={actionLoading !== null}
              />
            </View>
          )}
          {showCreatorDecline && (
            <Pressable
              className={`rounded-full px-6 py-3 items-center justify-center flex-row gap-2 border-2 border-love-primary/35 min-h-[44px] ${
                actionLoading === "decline" ? "opacity-60" : ""
              }`}
              onPress={handleDecline}
              disabled={actionLoading !== null}
            >
              {actionLoading === "decline" ? (
                <ActivityIndicator size="small" color="#FF4D82" />
              ) : (
                <RotateCcw size={18} color="#FF4D82" />
              )}
              <Text
                className="text-love-dark text-sm"
                style={{ fontFamily: "Nunito_700Bold" }}
              >
                Decline — mark as pending again
              </Text>
            </Pressable>
          )}
        </View>
      )}

      {celebrating && (
        <LottieView
          autoPlay
          loop={false}
          source={require("@/assets/animations/celebration.json")}
          onAnimationFinish={() => setCelebrating(false)}
          style={{
            width: 250,
            height: 250,
            position: "absolute",
            top: "30%",
            alignSelf: "center",
            pointerEvents: "none",
          }}
        />
      )}
    </View>
  );
}
