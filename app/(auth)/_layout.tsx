import { useAuth } from "@/hooks/useAuth";
import { useSafeNavigate } from "@/utils/useSafeNavigate";
import { Stack } from "expo-router";
import React, { useEffect } from "react";

const AuthLayout = () => {
  const { user } = useAuth();
  const { replace } = useSafeNavigate();

  // Redirect only non-guest authenticated users
  useEffect(() => {
    // Redirect only if user is logged in (non-guest)
    if (user && !user.isGuest) {
      replace("/(tabs)");
    }
  }, [user]);

  // If we're redirecting non-guest users, don't render anything
  if (user && !user.isGuest) {
    return null;
  }

  return (
    <>
      <Stack>
        <Stack.Screen
          name="index"
          options={{ title: "Auth", headerShown: false }}
        />

        <Stack.Screen
          name="Onboarding"
          options={{ title: "", headerShown: false }}
        />
      </Stack>
    </>
  );
};

export default AuthLayout;
