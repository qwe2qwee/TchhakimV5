import { useAuthStore } from "@/stores/useAuthStore";
import { Stack } from "expo-router";
import React from "react";

const AuthLayout = () => {
  const user = useAuthStore((state) => state.user);

  return (
    <>
      <Stack>
        <Stack.Screen
          name="index"
          options={{ title: "Auth", headerShown: false }}
        />
      </Stack>
    </>
  );
};

// Set displayName before export
export default AuthLayout;
