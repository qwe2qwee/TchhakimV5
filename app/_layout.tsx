import { setupLastSeenTracking } from "@/lib/lastSeenTracker";
import { cleanOldCache } from "@/lib/services/audioCache";
import { useFonts } from "expo-font";
import { router, Stack, useSegments } from "expo-router";
import React, { useCallback, useEffect } from "react";
import { I18nManager } from "react-native";
import "react-native-reanimated";
import Toast from "react-native-toast-message";
import LoadingScreen from "../components/Auth/LoadingScreen";
import { useAuthStore } from "../stores/useAuthStore";

// Constants for better maintainability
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

// Extracted RTL configuration for clarity
const configureRTL = () => {
  if (!I18nManager.isRTL) {
    I18nManager.allowRTL(false);
  }
  I18nManager.forceRTL(false);
};

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(FONTS);
  const isAppFirstLoad = useAuthStore((state) => state.isAppFirstLoad);
  const initializeAuth = useAuthStore((state) => state.initializeAuth);
  const user = useAuthStore((state) => state.user);
  const segments = useSegments();

  // Memoized initialization
  const initApp = useCallback(async () => {
    configureRTL();
    await initializeAuth();
  }, [initializeAuth]);

  // Initialize app once
  useEffect(() => {
    initApp();
  }, [initApp]);

  useEffect(() => {
    if (user?.id) {
      setupLastSeenTracking().startTracking(user.id);
    }
  }, [user?.id]);

  // In your root component
  useEffect(() => {
    cleanOldCache(7, 50).catch(console.warn);
  }, []);

  // Route protection and redirection logic
  useEffect(() => {
    if (!fontsLoaded || isAppFirstLoad) return;

    const inAuthGroup = segments[0] === "(auth)";
    const inAppGroup = segments[0] === "(tabs)" || segments[0] === "screens";
    const isRoot = (segments.length as number) === 0;

    // Case 1: Unauthenticated user (null)
    if (user === null) {
      // Redirect to auth if trying to access app routes or root
      if (inAppGroup || isRoot) {
        router.replace("/(auth)");
      }
    }
    // Case 2: Guest user (isGuest = true)
    else if (user?.isGuest) {
      // Redirect to tabs if at root
      if (isRoot) {
        router.replace("/(tabs)");
      }
    }
    // Case 3: Authenticated user (isGuest = false)
    else if (user && !user.isGuest) {
      // Redirect to tabs if trying to access auth or root
      if (inAuthGroup || isRoot) {
        router.replace("/(tabs)");
      }
    }
  }, [user, segments, fontsLoaded, isAppFirstLoad]);

  // Handle font loading errors
  if (fontError) {
    console.error("Font loading error:", fontError);
  }

  if (!fontsLoaded || isAppFirstLoad) {
    return <LoadingScreen />;
  }
  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        {/* فقط الضيوف يقدرون يشوفون (auth) */}
        <Stack.Screen name="(auth)" />
        {/* فقط المستخدمين الحقيقيين يشوفون (tabs) */}
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="screens" />

        {/* تحويل فوري حسب الحالة */}
        <Stack.Screen name="+not-found" />
        <Stack.Screen
          name="modal"
          options={{
            presentation: "modal",
          }}
        />
      </Stack>
      <Toast />
    </>
  );
}
