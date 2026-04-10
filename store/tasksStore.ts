import { sendPushToPartner } from "@/lib/notifications";
import { fetchTasksByCoupleId, normalizeTask } from "@/lib/queries/fetchers/tasks";
import { queryKeys } from "@/lib/queries/keys";
import { queryClient } from "@/lib/queryClient";
import { supabase } from "@/lib/supabase";
import { useProfileStore } from "@/store/profileStore";
import { create } from "zustand";

export type SubTask = {
  id: string;
  text: string;
  completed: boolean;
};

export type Task = {
  id: string;
  couple_id: string;
  created_by: string;
  assigned_to: string;
  title: string;
  description: string | null;
  points: number;
  status: "pending" | "completed" | "rejected";
  completed_at: string | null;
  created_at: string;
  sub_tasks: SubTask[];
};

type CreateTaskInput = Pick<
  Task,
  "couple_id" | "created_by" | "assigned_to" | "title" | "description" | "points"
> & { sub_tasks?: SubTask[] };

type UpdateTaskInput = Partial<
  Pick<Task, "title" | "description" | "points" | "sub_tasks">
>;

type FetchOpts = { silent?: boolean };

type TasksState = {
  tasks: Task[];
  loading: boolean;
  fetchTasks: (coupleId: string, opts?: FetchOpts) => Promise<void>;
  createTask: (task: CreateTaskInput) => Promise<void>;
  completeTask: (taskId: string) => Promise<void>;
  rejectTask: (taskId: string) => Promise<void>;
  declineTask: (taskId: string) => Promise<void>;
  updateSubTasks: (taskId: string, subTasks: SubTask[]) => Promise<void>;
  updateTask: (taskId: string, patch: UpdateTaskInput) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  reset: () => void;
};

export const useTasksStore = create<TasksState>((set, get) => ({
  tasks: [],
  loading: false,

  fetchTasks: async (coupleId, opts) => {
    if (!opts?.silent) set({ loading: true });
    const tasks = await fetchTasksByCoupleId(coupleId);
    set((s) => ({
      tasks,
      loading: opts?.silent ? s.loading : false,
    }));
  },

  createTask: async (task) => {
    const { data, error } = await supabase
      .from("tasks")
      .insert({ ...task, sub_tasks: task.sub_tasks ?? [] })
      .select()
      .single();
    if (error) throw error;
    if (data) set({ tasks: [normalizeTask(data), ...get().tasks] });
    void queryClient.invalidateQueries({ queryKey: queryKeys.tasks(task.couple_id) });

    const partnerToken = useProfileStore.getState().partner?.fcm_token;
    if (partnerToken) {
      void sendPushToPartner(partnerToken, "New task", `${task.title} · ${task.points} pts`);
    }
  },

  completeTask: async (taskId) => {
    const { data, error } = await supabase
      .from("tasks")
      .update({ status: "completed", completed_at: new Date().toISOString() })
      .eq("id", taskId)
      .select()
      .single();
    if (error) throw error;
    if (data) {
      const row = normalizeTask(data);
      set({ tasks: get().tasks.map((t) => (t.id === taskId ? row : t)) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks(row.couple_id) });
      void queryClient.invalidateQueries({ queryKey: ["profile"] });

      const { profile, partner } = useProfileStore.getState();
      const partnerToken = partner?.fcm_token;
      if (partnerToken) {
        const name = profile?.display_name ?? "Your partner";
        void sendPushToPartner(partnerToken, "Task completed", `${name} completed: ${row.title}`);
      }
    }
  },

  rejectTask: async (taskId) => {
    const { data, error } = await supabase
      .from("tasks")
      .update({ status: "rejected" })
      .eq("id", taskId)
      .select()
      .single();
    if (error) throw error;
    if (data) {
      const row = normalizeTask(data);
      set({ tasks: get().tasks.map((t) => (t.id === taskId ? row : t)) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks(row.couple_id) });

      const { profile, partner } = useProfileStore.getState();
      const partnerToken = partner?.fcm_token;
      if (partnerToken) {
        const name = profile?.display_name ?? "Your partner";
        void sendPushToPartner(partnerToken, "Task rejected", `${name} rejected: ${row.title}`);
      }
    }
  },

  declineTask: async (taskId) => {
    const { data, error } = await supabase
      .from("tasks")
      .update({ status: "pending", completed_at: null })
      .eq("id", taskId)
      .select()
      .single();
    if (error) throw error;
    if (data) {
      const row = normalizeTask(data);
      set({ tasks: get().tasks.map((t) => (t.id === taskId ? row : t)) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks(row.couple_id) });
      void queryClient.invalidateQueries({ queryKey: ["profile"] });

      const partnerToken = useProfileStore.getState().partner?.fcm_token;
      if (partnerToken) {
        void sendPushToPartner(partnerToken, "Task reopened", `Sent back to pending: ${row.title}`);
      }
    }
  },

  updateSubTasks: async (taskId, subTasks) => {
    const { data, error } = await supabase
      .from("tasks")
      .update({ sub_tasks: subTasks })
      .eq("id", taskId)
      .select()
      .single();
    if (error) throw error;
    if (data) {
      const row = normalizeTask(data);
      set({ tasks: get().tasks.map((t) => (t.id === taskId ? row : t)) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks(row.couple_id) });

      const partnerToken = useProfileStore.getState().partner?.fcm_token;
      if (partnerToken) {
        void sendPushToPartner(partnerToken, "Subtask progress", `Progress on: ${row.title}`);
      }
    }
  },

  updateTask: async (taskId, patch) => {
    const { data, error } = await supabase
      .from("tasks")
      .update(patch)
      .eq("id", taskId)
      .select()
      .single();
    if (error) throw error;
    if (data) {
      const row = normalizeTask(data);
      set({ tasks: get().tasks.map((t) => (t.id === taskId ? row : t)) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks(row.couple_id) });

      const partnerToken = useProfileStore.getState().partner?.fcm_token;
      if (partnerToken) {
        void sendPushToPartner(partnerToken, "Task updated", `Updated: ${row.title}`);
      }
    }
  },

  deleteTask: async (taskId) => {
    const t = get().tasks.find((x) => x.id === taskId);
    const coupleId = t?.couple_id;
    const { error } = await supabase.from("tasks").delete().eq("id", taskId);
    if (error) throw error;
    set({ tasks: get().tasks.filter((x) => x.id !== taskId) });
    if (coupleId) {
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks(coupleId) });
    }
  },

  reset: () => set({ tasks: [], loading: false }),
}));
