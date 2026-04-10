import { Platform } from "react-native";
import { supabase } from "./supabase";

let notificationHandlerRegistered = false;

export async function registerPushNotifications(userId: string) {
  try {
    const [Device, Notifications] = await Promise.all([
      import("expo-device"),
      import("expo-notifications"),
    ]);

    if (!Device.isDevice) return;

    if (!notificationHandlerRegistered) {
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowBanner: true,
          shouldShowList: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
        }),
      });
      notificationHandlerRegistered = true;
    }

    const { status: existing } = await Notifications.getPermissionsAsync();
    let finalStatus = existing;

    if (existing !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") return;

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "default",
        importance: Notifications.AndroidImportance.MAX,
      });
    }

    const tokenData = await Notifications.getDevicePushTokenAsync();
    const fcmToken = tokenData.data;

    await supabase
      .from("profiles")
      .update({ fcm_token: fcmToken })
      .eq("user_id", userId);

    return fcmToken;
  } catch {
    // Expo Go / web: native push modules may be absent; use a dev build for FCM tokens.
    return;
  }
}

/** Partner push delivery requires a backend that can send to device tokens (e.g. Supabase Edge Function). */
export async function sendPushToPartner(
  _partnerFcmToken: string,
  _title: string,
  _body: string
) {}
