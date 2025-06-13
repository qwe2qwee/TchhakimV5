import { useColorScheme } from "@/hooks/useColorScheme";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import React, { useEffect } from "react";
import { I18nManager } from "react-native";
import "react-native-reanimated";
import Toast from "react-native-toast-message";
import LoadingScreen from "../components/Auth/LoadingScreen";
import { useAuthStore } from "../stores/useAuthStore";

function RootLayoutInner() {
  const user = useAuthStore((state) => state.user);
  const isAppFirstLoad = useAuthStore((state) => state.isAppFirstLoad);
  const { initializeAuth } = useAuthStore();

  useEffect(() => {
    // Check for existing sessions on app start
    if (!I18nManager.isRTL) {
      I18nManager.allowRTL(false);
      I18nManager.forceRTL(false);
    } else {
      I18nManager.forceRTL(false); // Force LTR even if the device is in RTL mode
    }
    initializeAuth();
  }, []);

  if (isAppFirstLoad) {
    return <LoadingScreen />;
  }

  // Both regular users and guests (user.isGuest === true) will be directed to MainApp
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {!user ? (
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      ) : (
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      )}
      <Stack.Screen name="home/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="home/filter" options={{ headerShown: false }} />
      <Stack.Screen name="home/search" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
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
  });

  if (!loaded) {
    return <LoadingScreen />;
  }

  return (
    <>
      <RootLayoutInner />
      <Toast />
    </>
  );
}
