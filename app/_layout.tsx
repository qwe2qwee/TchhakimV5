// app/_layout.tsx
import LoadingScreen from "@/components/Auth/LoadingScreen";
import { ToastProvider } from "@/components/ui/toast/ToastContext";
import { TabBarHeightProvider } from "@/hooks/TabBarHeightContext";
import { useAuthActions, useAuthComputed, useAuthData } from "@/hooks/useAuth";
import {
  cleanupLastSeenTracking,
  setupLastSeenTracking,
} from "@/lib/lastSeenTracker";
import { cleanOldCache } from "@/lib/services/audioCache";
import { ChatService } from "@/lib/services/chat-list-service";
import { useSafeNavigate } from "@/utils/useSafeNavigate";
import { useFonts } from "expo-font";
import * as Location from "expo-location";
import { Stack, useSegments } from "expo-router";
import React, { useEffect, useState } from "react";
import { Alert, I18nManager, StyleSheet, View } from "react-native";
import { SystemBars } from "react-native-edge-to-edge";
import "react-native-reanimated";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import "../polyfills";

// Types for location permission status
type LocationPermissionStatus = "granted" | "denied" | "error" | null;

export default function RootLayout() {
  const { user, isInitialized, isAppFirstLoad, lang } = useAuthData();
  const { initializeAuth } = useAuthActions();
  const { replace } = useSafeNavigate();

  const authComputed = useAuthComputed();

  // Add state to track location permission status with proper typing
  const [locationPermissionChecked, setLocationPermissionChecked] =
    useState<boolean>(false);
  const [locationPermissionStatus, setLocationPermissionStatus] =
    useState<LocationPermissionStatus>(null);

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

  const [fontsLoaded] = useFonts(FONTS);
  const segments = useSegments();

  useEffect(() => {
    initializeAuth(lang);
  }, []);

  useEffect(() => {
    I18nManager.allowRTL(false);
    I18nManager.forceRTL(false);
  }, []);

  // Add useEffect to request location permissions
  useEffect(() => {
    const requestLocationPermissions = async (): Promise<void> => {
      try {
        // Check current permissions first
        const { status: existingStatus } =
          await Location.getForegroundPermissionsAsync();

        if (existingStatus === "granted") {
          setLocationPermissionStatus("granted");
          setLocationPermissionChecked(true);
          return;
        }

        // Request permission if not granted
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status === "granted") {
          setLocationPermissionStatus("granted");
          console.log("Location permission granted");
        } else {
          setLocationPermissionStatus("denied");
          console.log("Location permission denied");

          // Show alert to user (optional)
          Alert.alert(
            "صلاحية الموقع",
            "لم يتم منح صلاحية الوصول للموقع. يمكنك تفعيلها من الإعدادات لاحقاً.",
            [{ text: "حسناً", style: "default" }]
          );
        }
      } catch (error) {
        console.error("Error requesting location permissions:", error);
        setLocationPermissionStatus("error");
      } finally {
        setLocationPermissionChecked(true);
      }
    };

    // Request permissions after fonts are loaded and app is initialized
    if (fontsLoaded && isInitialized && !isAppFirstLoad) {
      requestLocationPermissions();
    }
  }, [fontsLoaded, isInitialized, isAppFirstLoad]);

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

  useEffect(() => {
    // Add locationPermissionChecked to conditions
    if (
      !fontsLoaded ||
      !isInitialized ||
      isAppFirstLoad ||
      !locationPermissionChecked
    )
      return;

    const inAuth = segments[0] === "(auth)";
    const inApp = segments[0] === "(tabs)" || segments[0] === "screens";
    const isRoot = !segments.length;

    if (user === null && (inApp || isRoot)) replace("/(auth)/Onboarding");
    else if (authComputed.isGuest && isRoot) replace("/(tabs)");
    else if (!authComputed.isGuest && user && (inAuth || isRoot))
      replace("/(tabs)");
  }, [
    user,
    segments,
    fontsLoaded,
    isInitialized,
    isAppFirstLoad,
    locationPermissionChecked, // Add this to dependencies
    authComputed.isGuest,
  ]);

  // Add locationPermissionChecked to conditions
  if (
    !fontsLoaded ||
    !isInitialized ||
    isAppFirstLoad ||
    !locationPermissionChecked
  )
    return <LoadingScreen />;

  return (
    <TabBarHeightProvider>
      <SafeAreaProvider>
        <ToastProvider>
          <InnerLayout />
        </ToastProvider>
      </SafeAreaProvider>
    </TabBarHeightProvider>
  );
}

function InnerLayout() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root]}>
      <SystemBars style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="screens" />
        <Stack.Screen name="+not-found" />
        <Stack.Screen
          name="modal"
          options={{ presentation: "modal", headerShown: false }}
        />
      </Stack>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#fff" },
});
