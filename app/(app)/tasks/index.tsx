import { subtaskCounts } from "@/components/tasks/SubtaskIndicator";
import { TaskCard } from "@/components/tasks/TaskCard";
import { FloatingActionButton } from "@/components/ui/FloatingActionButton";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import {
    useCoupleTasksQuery,
    useUserProfileQuery,
} from "@/hooks/queries/useCoupleSyncedQueries";
import { cardShadow } from "@/lib/ui/shadows";
import { useAuthStore } from "@/store/authStore";
import { useCoupleStore } from "@/store/coupleStore";
import { useTasksStore } from "@/store/tasksStore";
import { useLocalSearchParams, useRouter } from "expo-router";
import LottieView from "lottie-react-native";
import { ListChecks, ListTodo } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    Text,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Tab = "mine" | "given";
type StatusScope = "pending" | "all";

export default function TasksScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { tab: tabParam } = useLocalSearchParams<{ tab?: string }>();
  const session = useAuthStore((s) => s.session);
  const couple = useCoupleStore((s) => s.couple);
  const tasks = useTasksStore((s) => s.tasks);
  const loading = useTasksStore((s) => s.loading);
  const completeTask = useTasksStore((s) => s.completeTask);
  const rejectTask = useTasksStore((s) => s.rejectTask);
  const declineTask = useTasksStore((s) => s.declineTask);
  const deleteTask = useTasksStore((s) => s.deleteTask);
  const [tab, setTab] = useState<Tab>("mine");
  const [statusScope, setStatusScope] = useState<StatusScope>("pending");
  const [celebrating, setCelebrating] = useState(false);

  useEffect(() => {
    if (tabParam !== "given") return;
    setTab("given");
    router.setParams({ tab: undefined });
  }, [tabParam, router]);

  const { refetch, isFetching } = useCoupleTasksQuery(couple?.id);
  useUserProfileQuery(session?.user?.id);

  const onRefresh = useCallback(() => {
    void refetch();
  }, [refetch]);

  const userId = session?.user?.id;
  const filteredTasks = useMemo(() => {
    const scope = tasks.filter((t) =>
      tab === "mine" ? t.assigned_to === userId : t.created_by === userId
    );
    if (statusScope === "pending") {
      return scope.filter((t) => t.status === "pending");
    }
    return scope;
  }, [tasks, tab, userId, statusScope]);

  const listSummary = useMemo(() => {
    const withChecklists = filteredTasks.filter((t) => subtaskCounts(t).total > 0).length;
    return { count: filteredTasks.length, withChecklists };
  }, [filteredTasks]);

  const handleComplete = async (taskId: string) => {
    await completeTask(taskId);
    setCelebrating(true);
  };

  const handleDeleteTask = (taskId: string) => {
    Alert.alert("Delete task?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteTask(taskId);
          } catch {
            Alert.alert("Error", "Could not delete task");
          }
        },
      },
    ]);
  };

  const tabLabel = tab === "mine" ? "For you" : "You assigned";

  return (
    <View className="flex-1 bg-love-surface" style={{ paddingTop: insets.top }}>
      <View className="px-4 pt-3 pb-2">
        <Text
          className="text-love-dark text-2xl mb-1"
          style={{ fontFamily: "Nunito_700Bold" }}
        >
          Tasks
        </Text>
        <Text
          className="text-love-text/60 text-sm mb-4 leading-5"
          style={{ fontFamily: "Nunito_400Regular" }}
        >
          See what your partner asked you to do — and tasks you created for them.
        </Text>

        <View
          className="bg-white rounded-[18px] border border-love-border/90 p-3.5 mb-3"
          style={cardShadow}
        >
          <SegmentedControl
            className="mb-3"
            segments={[
              { key: "mine", label: "For me" },
              { key: "given", label: "I gave" },
            ]}
            value={tab}
            onChange={setTab}
            variant="primary"
          />
          <View className="h-px bg-love-border/70 mb-3" />
          <SegmentedControl
            segments={[
              { key: "pending", label: "Pending" },
              { key: "all", label: "All statuses" },
            ]}
            value={statusScope}
            onChange={setStatusScope}
            variant="secondary"
            size="sm"
          />
        </View>

        <View className="flex-row items-center justify-between px-0.5 mb-2">
          <Text
            className="text-love-text/55 text-[11px] uppercase tracking-wider"
            style={{ fontFamily: "Nunito_600SemiBold" }}
          >
            {tabLabel}
          </Text>
          <View className="flex-row items-center gap-3">
            <Text
              className="text-love-dark text-sm"
              style={{ fontFamily: "Nunito_700Bold" }}
            >
              {listSummary.count} task{listSummary.count === 1 ? "" : "s"}
            </Text>
            {listSummary.withChecklists > 0 && (
              <View className="flex-row items-center gap-1 bg-love-accent/70 px-2 py-0.5 rounded-full border border-love-primary/15">
                <ListChecks size={12} color="#E94A7C" />
                <Text
                  className="text-love-dark text-[11px]"
                  style={{ fontFamily: "Nunito_700Bold" }}
                >
                  {listSummary.withChecklists} with checklist
                  {listSummary.withChecklists === 1 ? "" : "s"}
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>

      {loading && tasks.length === 0 ? (
        <View className="flex-1 items-center justify-center bg-love-surface">
          <ActivityIndicator size="large" color="#FF4D82" />
        </View>
      ) : (
        <FlatList
          data={filteredTasks}
          keyExtractor={(t) => t.id}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 4,
            paddingBottom: 100,
            flexGrow: 1,
          }}
          refreshControl={
            <RefreshControl
              refreshing={isFetching}
              onRefresh={onRefresh}
              tintColor="#FF4D82"
            />
          }
          renderItem={({ item }) => {
            const canManage =
              item.created_by === userId && item.status === "pending";
            return (
              <TaskCard
                task={item}
                isAssignedToMe={item.assigned_to === userId}
                isCreatedByMe={item.created_by === userId}
                onPress={() => router.push(`/(app)/tasks/${item.id}`)}
                onComplete={() => handleComplete(item.id)}
                onReject={() => rejectTask(item.id)}
                onDecline={() => declineTask(item.id)}
                onEdit={
                  canManage
                    ? () => router.push(`/(app)/tasks/edit/${item.id}`)
                    : undefined
                }
                onDelete={
                  canManage ? () => handleDeleteTask(item.id) : undefined
                }
              />
            );
          }}
          ListEmptyComponent={
            <View className="items-center pt-12 px-6">
              <View className="bg-love-accent/90 rounded-[22px] p-5 mb-4 border border-love-border">
                <ListTodo size={36} color="#FF4D82" />
              </View>
              <Text
                className="text-love-dark text-lg text-center mb-2"
                style={{ fontFamily: "Nunito_700Bold" }}
              >
                Nothing here yet
              </Text>
              <Text
                className="text-love-text/60 text-sm text-center leading-5 max-w-[280px]"
                style={{ fontFamily: "Nunito_400Regular" }}
              >
                {statusScope === "pending"
                  ? tab === "mine"
                    ? "No pending tasks for you. Ask your partner to assign something — or create a task for them."
                    : "No pending tasks you gave. Create one with + below."
                  : tab === "mine"
                    ? "No tasks in this list yet."
                    : "You have not assigned any tasks yet."}
              </Text>
            </View>
          }
        />
      )}

      {celebrating && (
        <LottieView
          autoPlay
          loop={false}
          source={require("@/assets/animations/celebration.json")}
          onAnimationFinish={() => setCelebrating(false)}
          style={{
            width: 200,
            height: 200,
            position: "absolute",
            top: "40%",
            alignSelf: "center",
            pointerEvents: "none",
          }}
        />
      )}

      <FloatingActionButton onPress={() => router.push("/(app)/tasks/create")} />
    </View>
  );
}
