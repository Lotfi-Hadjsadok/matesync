import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { useAuthStore } from "@/store/authStore";
import { useProfileStore } from "@/store/profileStore";
import { useTasksStore, type SubTask } from "@/store/tasksStore";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Flame, Plus, Trash2 } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const POINT_OPTIONS = [1, 3, 5, 10, 15, 25, 50];

export default function EditTaskScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const session = useAuthStore((s) => s.session);
  const partner = useProfileStore((s) => s.partner);
  const tasks = useTasksStore((s) => s.tasks);
  const updateTask = useTasksStore((s) => s.updateTask);
  const deleteTask = useTasksStore((s) => s.deleteTask);

  const task = useMemo(() => tasks.find((t) => t.id === id), [tasks, id]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [points, setPoints] = useState(5);
  const [subTasks, setSubTasks] = useState<SubTask[]>([]);
  const [subTaskInput, setSubTaskInput] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!task) return;
    setTitle(task.title);
    setDescription(task.description ?? "");
    setPoints(task.points);
    setSubTasks(task.sub_tasks.map((s) => ({ ...s })));
  }, [task]);

  const canEdit =
    task &&
    session?.user?.id === task.created_by &&
    task.status === "pending";

  const addSubTask = () => {
    const text = subTaskInput.trim();
    if (!text) return;
    setSubTasks((prev) => [
      ...prev,
      { id: Math.random().toString(36).slice(2), text, completed: false },
    ]);
    setSubTaskInput("");
  };

  const removeSubTask = (sid: string) => {
    setSubTasks((prev) => prev.filter((s) => s.id !== sid));
  };

  const handleSave = async () => {
    if (!title.trim() || !task || !canEdit) return;
    setLoading(true);
    try {
      await updateTask(task.id, {
        title: title.trim(),
        description: description.trim() || null,
        points,
        sub_tasks: subTasks,
      });
      router.back();
    } catch {
      Alert.alert("Error", "Could not update task");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    if (!task || !canEdit) return;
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

  if (!task) {
    return (
      <View className="flex-1 bg-love-surface items-center justify-center px-8">
        <Text
          className="text-love-text/70 text-center"
          style={{ fontFamily: "Nunito_600SemiBold" }}
        >
          Task not found
        </Text>
      </View>
    );
  }

  if (!canEdit) {
    return (
      <View className="flex-1 bg-love-surface items-center justify-center px-8">
        <Text
          className="text-love-text/70 text-center"
          style={{ fontFamily: "Nunito_600SemiBold" }}
        >
          You can only edit tasks you created while they are still pending.
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-love-surface"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View className="flex-1">
        <ScreenHeader
          paddingTop={insets.top + 10}
          onBack={() => router.back()}
          title={`Edit task · ${partner?.display_name ?? "Partner"}`}
        />

        <ScrollView
          className="flex-1 bg-love-surface"
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 14,
            paddingBottom: 16,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Card className="mb-4">
            <Text
              className="text-love-dark text-sm mb-2"
              style={{ fontFamily: "Nunito_700Bold" }}
            >
              Title
            </Text>
            <TextInput
              className="bg-love-field rounded-xl px-4 py-3 text-love-dark text-sm border border-love-border"
              style={{ fontFamily: "Nunito_600SemiBold" }}
              placeholder="e.g. Buy groceries"
              placeholderTextColor="#A89098"
              value={title}
              onChangeText={setTitle}
            />
          </Card>

          <Card className="mb-4">
            <Text
              className="text-love-dark text-sm mb-2"
              style={{ fontFamily: "Nunito_700Bold" }}
            >
              Description (optional)
            </Text>
            <TextInput
              className="bg-love-field rounded-xl px-4 py-3 text-love-dark text-sm border border-love-border"
              style={{
                fontFamily: "Nunito_600SemiBold",
                minHeight: 80,
                textAlignVertical: "top",
              }}
              placeholder="Add some details..."
              placeholderTextColor="#A89098"
              value={description}
              onChangeText={setDescription}
              multiline
            />
          </Card>

          <Card className="mb-4">
            <Text
              className="text-love-dark text-sm mb-3"
              style={{ fontFamily: "Nunito_700Bold" }}
            >
              Sub-tasks (optional)
            </Text>

            {subTasks.map((s) => (
              <View
                key={s.id}
                className="flex-row items-center gap-2 py-2.5 border-b border-love-border"
              >
                <View className="w-2 h-2 rounded-full bg-love-primary/40" />
                <Text
                  className="flex-1 text-love-dark text-sm"
                  style={{ fontFamily: "Nunito_600SemiBold" }}
                >
                  {s.text}
                </Text>
                <Pressable onPress={() => removeSubTask(s.id)} hitSlop={8}>
                  <Trash2 size={16} color="#EF5350" />
                </Pressable>
              </View>
            ))}

            <View className="flex-row gap-2 mt-3">
              <TextInput
                className="flex-1 bg-love-field rounded-xl px-4 py-3 text-love-dark text-sm border border-love-border"
                style={{ fontFamily: "Nunito_600SemiBold" }}
                placeholder="Add an item..."
                placeholderTextColor="#A89098"
                value={subTaskInput}
                onChangeText={setSubTaskInput}
                onSubmitEditing={addSubTask}
                returnKeyType="done"
              />
              <Pressable
                className="bg-love-primary rounded-xl px-4 items-center justify-center min-w-[44px]"
                onPress={addSubTask}
              >
                <Plus size={20} color="#fff" />
              </Pressable>
            </View>
          </Card>

          <Card className="mb-4">
            <View className="flex-row items-center gap-1.5 mb-3">
              <Flame size={16} color="#E94A7C" fill="#E94A7C" />
              <Text
                className="text-love-dark text-sm"
                style={{ fontFamily: "Nunito_700Bold" }}
              >
                Points reward
              </Text>
            </View>
            <View className="flex-row flex-wrap gap-2">
              {POINT_OPTIONS.map((p) => (
                <Pressable
                  key={p}
                  className={`rounded-full px-4 py-2 flex-row items-center gap-1.5 ${
                    points === p ? "bg-love-gold" : "bg-love-field border border-love-border"
                  }`}
                  onPress={() => setPoints(p)}
                >
                  <Flame
                    size={14}
                    color={points === p ? "#fff" : "#E94A7C"}
                    fill={points === p ? "#fff" : "#E94A7C"}
                  />
                  <Text
                    className={`text-sm ${points === p ? "text-white" : "text-love-dark"}`}
                    style={{ fontFamily: "Nunito_700Bold" }}
                  >
                    {p}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Card>

          <Button title="Delete task" onPress={handleDelete} variant="outline" />
        </ScrollView>

        <View
          className="px-4 pt-2 border-t border-love-border/60 bg-white"
          style={{ paddingBottom: Math.max(insets.bottom, 12) }}
        >
          <Button
            title="Save changes"
            onPress={handleSave}
            loading={loading}
            disabled={!title.trim()}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
