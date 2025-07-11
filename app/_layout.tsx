import "../polyfills";

import LoadingScreen from "@/components/Auth/LoadingScreen";
import { useAuthActions, useAuthComputed, useAuthData } from "@/hooks/useAuth";
import {
  cleanupLastSeenTracking,
  setupLastSeenTracking,
} from "@/lib/lastSeenTracker";
import { cleanOldCache } from "@/lib/services/audioCache";
import { ChatService } from "@/lib/services/chat-list-service";
import { useFonts } from "expo-font";
import { router, Stack, useSegments } from "expo-router";
import React, { useEffect } from "react";
import { I18nManager } from "react-native";
import "react-native-reanimated";
import Toast from "react-native-toast-message";

const FONTS = {
  SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  SomarBold: require("../assets/fonts/Somar-Bold.ttf"),
  IBMPlexSansArabicLight: require("../assets/fonts/IBMPlexSansArabic-Light.ttf"),
  IBMPlexSansArabicBold: require("../assets/fonts/IBMPlexSansArabic-Bold.ttf"),
  IBMPlexSansArabicSemiBold: require("../assets/fonts/IBMPlexSansArabic-SemiBold.ttf"),
  IBMPlexSansArabicRegular: require("../assets/fonts/IBMPlexSansArabic-Regular.ttf"),
  IBMPlexSansArabicMedium: require("../assets/fonts/IBMPlexSansArabic-Medium.ttf"),
  IBMPlexSansArabicExtraLight: require("../assets/fonts/IBMPlexSansArabic-ExtraLight.ttf"),
  IBMPlexSansArabicThin: require("../assets/fonts/IBMPlexSansArabic-Thin.ttf"),
  HelveticaBold: require("../assets/fonts/Helvetica-Bold.ttf"),
};

const configureRTL = () => {
  if (!I18nManager.isRTL) {
    I18nManager.allowRTL(false);
  }
  I18nManager.forceRTL(false);
};

export default function RootLayout() {
  // ✅ FIXED: Get all the loading states you need
  const { user, isInitialized, isAppFirstLoad, isLoading, lang } =
    useAuthData();
  const { initializeAuth } = useAuthActions();
  const { isGuest } = useAuthComputed();
  const [fontsLoaded, fontError] = useFonts(FONTS);

  const segments = useSegments();

  // ✅ Initialize auth only once
  useEffect(() => {
    initializeAuth(lang);
  }, []);

  useEffect(() => {
    configureRTL();
  }, []);

  useEffect(() => {
    if (user?.id) {
      setupLastSeenTracking().startTracking(user.id);
      ChatService.startCacheReconciliation(user.id);
    } else {
      ChatService.stopCacheReconciliation();
      cleanupLastSeenTracking();
    }
  }, [user?.id]);

  useEffect(() => {
    cleanOldCache(7, 50).catch(console.warn);
  }, []);

  // ✅ Navigation logic - only run when everything is ready
  useEffect(() => {
    // Don't navigate if still loading
    if (!fontsLoaded || !isInitialized || isAppFirstLoad) {
      return;
    }

    const inAuthGroup = segments[0] === "(auth)";
    const inAppGroup = segments[0] === "(tabs)" || segments[0] === "screens";
    const isRoot = !segments.length;

    if (user === null && (inAppGroup || isRoot)) {
      router.replace("/(auth)/Onboarding");
    } else if (isGuest && isRoot) {
      router.replace("/(tabs)");
    } else if (!isGuest && user && (inAuthGroup || isRoot)) {
      router.replace("/(tabs)");
    }
  }, [
    user,
    isGuest,
    segments,
    fontsLoaded,
    isInitialized,
    isAppFirstLoad,
    isLoading,
  ]);

  if (fontError) {
    console.error("Font loading error:", fontError);
  }

  // ✅ FIXED: Show loading screen for ALL loading states
  if (!fontsLoaded || !isInitialized || isAppFirstLoad) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="screens" />
        <Stack.Screen name="+not-found" />
        <Stack.Screen
          name="modal"
          options={{
            presentation: "modal", // ← هذا فقط يكفي لـ React Native
            headerShown: false,
          }}
        />
      </Stack>
      <Toast />
    </>
  );
}
