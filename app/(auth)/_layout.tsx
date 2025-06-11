import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";

const AuthLayout = () => {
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
AuthLayout.displayName = "AuthLayout";

export default AuthLayout;
