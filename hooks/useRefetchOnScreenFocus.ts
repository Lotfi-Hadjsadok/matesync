import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";

/**
 * Refetches when the current screen gains focus (tab or stack).
 * Pairs with React Query `refetch`; deduped per query key across the app.
 */
export function useRefetchOnScreenFocus(
  refetch: () => Promise<unknown>,
  enabled: boolean
) {
  useFocusEffect(
    useCallback(() => {
      if (enabled) {
        void refetch();
      }
    }, [enabled, refetch])
  );
}
