import {
  useCoupleGiftsQuery,
  useCoupleQuery,
  useCoupleTasksQuery,
  usePartnerProfileQuery,
  useUserProfileQuery,
} from "@/hooks/queries";
import { tabBarShadow } from "@/lib/ui/shadows";
import { giftHasRedemptionsLeft, useGiftsStore } from "@/store/giftsStore";
import { useAuthStore } from "@/store/authStore";
import { useCoupleStore } from "@/store/coupleStore";
import { useTasksStore } from "@/store/tasksStore";
import { Redirect, Tabs } from "expo-router";
import { Award, Home, ListTodo, User } from "lucide-react-native";
import { useMemo } from "react";

function tabBadge(count: number) {
  if (count <= 0) return undefined;
  return count > 99 ? "99+" : count;
}

export default function AppLayout() {
  const session = useAuthStore((s) => s.session);
  const couple = useCoupleStore((s) => s.couple);
  const tasks = useTasksStore((s) => s.tasks);
  const gifts = useGiftsStore((s) => s.gifts);

  const uid = session?.user?.id;
  const partnerId = couple
    ? couple.user1_id === uid
      ? couple.user2_id
      : couple.user1_id
    : null;

  useCoupleQuery(uid);
  useCoupleTasksQuery(couple?.id);
  useCoupleGiftsQuery(couple?.id);
  useUserProfileQuery(uid);
  usePartnerProfileQuery(partnerId);

  const { pendingTasksTabBadge, pendingRewardsTabBadge } = useMemo(() => {
    if (!uid) {
      return { pendingTasksTabBadge: 0, pendingRewardsTabBadge: 0 };
    }
    const taskCount = tasks.filter(
      (t) => t.assigned_to === uid && t.status === "pending"
    ).length;
    const rewardCount = gifts.filter(
      (g) =>
        !!g.pending_requested_by &&
        g.created_by === uid &&
        giftHasRedemptionsLeft(g)
    ).length;
    return {
      pendingTasksTabBadge: taskCount,
      pendingRewardsTabBadge: rewardCount,
    };
  }, [tasks, gifts, uid]);

  if (!session) return <Redirect href="/" />;
  if (!couple || (couple.status !== "active" && couple.status !== "pending")) {
    return <Redirect href="/pair" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#FFFBFC",
          borderTopColor: "#EDE5E9",
          borderTopWidth: 1,
          paddingTop: 8,
          paddingBottom: 10,
          height: 78,
          ...tabBarShadow,
        },
        tabBarActiveTintColor: "#FF4D82",
        tabBarInactiveTintColor: "#9CA3AF",
        tabBarLabelStyle: {
          fontFamily: "Nunito_600SemiBold",
          fontSize: 11,
          marginTop: 2,
        },
        tabBarBadgeStyle: {
          backgroundColor: "#FF4D82",
          fontSize: 10,
          fontFamily: "Nunito_700Bold",
          minWidth: 18,
        },
      }}
    >
      <Tabs.Screen
        name="home/index"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => <Home size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="tasks/index"
        options={{
          title: "Tasks",
          tabBarIcon: ({ color }) => <ListTodo size={22} color={color} />,
          tabBarBadge: tabBadge(pendingTasksTabBadge),
        }}
      />
      <Tabs.Screen
        name="tasks/create"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="tasks/[id]"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="tasks/edit/[id]"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="gifts/index"
        options={{
          title: "Rewards",
          tabBarIcon: ({ color }) => <Award size={22} color={color} />,
          tabBarBadge: tabBadge(pendingRewardsTabBadge),
        }}
      />
      <Tabs.Screen
        name="gifts/create"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="gifts/[id]"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="profile/index"
        options={{
          title: "Profile",
          tabBarIcon: ({ color }) => <User size={22} color={color} />,
        }}
      />
    </Tabs>
  );
}
