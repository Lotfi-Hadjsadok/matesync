import { queryClient } from "@/lib/queryClient";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/store/authStore";

/** Ends Supabase session and clears in-memory auth state immediately. */
export async function signOutUser() {
  await supabase.auth.signOut();
  useAuthStore.getState().setSession(null);
  queryClient.clear();
}
