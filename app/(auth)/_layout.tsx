import { useAuthStore } from "@/stores/useAuthStore";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";

const AuthLayout = () => {
  const user = useAuthStore((state) => state.user);

  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{ title: "Auth", headerShown: false }}
      />
      <StatusBar style="light" backgroundColor="#F7F7F7" />
    </Stack>
  );
};

// Set displayName before export
export default AuthLayout;
