import { Tabs } from "expo-router";
import React from "react";

import { HapticTab } from "@/components/haptic-tab";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import Entypo from "@expo/vector-icons/Entypo";

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? "light"].tint,
        headerShown: false,
        tabBarButton: HapticTab,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarStyle: { display: "none" },
          title: "Login",
          tabBarIcon: ({ color }) => (
            <Entypo name="login" size={24} color="white" />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          tabBarStyle: { display: "none" },
          title: "Register",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="person.fill.badge.plus" color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
