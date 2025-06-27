import { useColorScheme } from "@/hooks/useColorScheme";
import { cleanOldCache } from "@/lib/services/audioCache";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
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

function RootLayoutInner() {
  const user = useAuthStore((state) => state.user);
  const isAppFirstLoad = useAuthStore((state) => state.isAppFirstLoad);
  const initializeAuth = useAuthStore((state) => state.initializeAuth);

  // Memoized initialization
  const initApp = useCallback(async () => {
    configureRTL();
    await initializeAuth();
  }, [initializeAuth]);

  useEffect(() => {
    initApp();
  }, [initApp]);

  if (isAppFirstLoad) {
    return <LoadingScreen />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {!user ? <Stack.Screen name="(auth)" /> : <Stack.Screen name="(tabs)" />}
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [fontsLoaded] = useFonts(FONTS);

  useEffect(() => {
    cleanOldCache(7, 50).catch(console.warn);
  }, []);

  if (!fontsLoaded) {
    return <LoadingScreen />;
  }

  return (
    <>
      <RootLayoutInner />
      <Toast />
    </>
  );
}
