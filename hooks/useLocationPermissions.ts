// hooks/useLocationPermissions.ts
import * as Location from "expo-location";
import { useEffect, useState } from "react";
import { Alert, Linking } from "react-native";

// Types
interface LocationPermissionResult {
  success: boolean;
  status?: Location.PermissionStatus;
  error?: any;
  message?: string;
}

interface WatchLocationOptions {
  accuracy?: Location.Accuracy;
  timeInterval?: number;
  distanceInterval?: number;
}

type SupportedLanguage = "ar" | "en" | "fr";

interface Translations {
  ar: {
    locationSettings: string;
    canEnableFromSettings: string;
    cancel: string;
    settings: string;
    locationPermission: string;
    needsPermissionMessage: string;
    later: string;
    grantPermission: string;
    needsForegroundFirst: string;
  };
  en: {
    locationSettings: string;
    canEnableFromSettings: string;
    cancel: string;
    settings: string;
    locationPermission: string;
    needsPermissionMessage: string;
    later: string;
    grantPermission: string;
    needsForegroundFirst: string;
  };
  fr: {
    locationSettings: string;
    canEnableFromSettings: string;
    cancel: string;
    settings: string;
    locationPermission: string;
    needsPermissionMessage: string;
    later: string;
    grantPermission: string;
    needsForegroundFirst: string;
  };
}

// Translations
const translations: Translations = {
  ar: {
    locationSettings: "إعدادات الموقع",
    canEnableFromSettings: "يمكنك تفعيل صلاحية الموقع من الإعدادات",
    cancel: "إلغاء",
    settings: "الإعدادات",
    locationPermission: "صلاحية الموقع",
    needsPermissionMessage: "التطبيق يحتاج إلى صلاحية الموقع للعمل بشكل صحيح",
    later: "لاحقاً",
    grantPermission: "منح الصلاحية",
    needsForegroundFirst: "يجب منح صلاحية الموقع أولاً",
  },
  en: {
    locationSettings: "Location Settings",
    canEnableFromSettings: "You can enable location permission from settings",
    cancel: "Cancel",
    settings: "Settings",
    locationPermission: "Location Permission",
    needsPermissionMessage:
      "The app needs location permission to work properly",
    later: "Later",
    grantPermission: "Grant Permission",
    needsForegroundFirst:
      "Foreground location permission must be granted first",
  },
  fr: {
    locationSettings: "Paramètres de localisation",
    canEnableFromSettings:
      "Vous pouvez activer la permission de localisation depuis les paramètres",
    cancel: "Annuler",
    settings: "Paramètres",
    locationPermission: "Permission de localisation",
    needsPermissionMessage:
      "L'application a besoin de la permission de localisation pour fonctionner correctement",
    later: "Plus tard",
    grantPermission: "Accorder la permission",
    needsForegroundFirst:
      "La permission de localisation en premier plan doit être accordée en premier",
  },
};

export const useLocationPermissions = (language: SupportedLanguage = "en") => {
  const [permissionStatus, setPermissionStatus] =
    useState<Location.PermissionStatus | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [currentLocation, setCurrentLocation] =
    useState<Location.LocationObject | null>(null);

  // Get current language translations
  const t = translations[language];

  // Check current permissions
  const checkPermissions = async (): Promise<
    Location.PermissionStatus | "error"
  > => {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      setPermissionStatus(status);
      return status;
    } catch (error) {
      console.error("Error checking location permissions:", error);
      return "error";
    } finally {
      setIsLoading(false);
    }
  };

  // Request location permissions
  const requestPermissions = async (): Promise<LocationPermissionResult> => {
    try {
      setIsLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      setPermissionStatus(status);

      if (status === "granted") {
        return { success: true, status };
      } else {
        return { success: false, status };
      }
    } catch (error) {
      console.error("Error requesting location permissions:", error);
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  // Request background location permissions
  const requestBackgroundPermissions =
    async (): Promise<LocationPermissionResult> => {
      try {
        // Make sure we have foreground permission first
        const foregroundStatus = await checkPermissions();

        if (foregroundStatus !== "granted") {
          const foregroundResult = await requestPermissions();
          if (!foregroundResult.success) {
            return {
              success: false,
              message: t.needsForegroundFirst,
            };
          }
        }

        const { status } = await Location.requestBackgroundPermissionsAsync();

        if (status === "granted") {
          return { success: true, status };
        } else {
          return { success: false, status };
        }
      } catch (error) {
        console.error(
          "Error requesting background location permissions:",
          error
        );
        return { success: false, error };
      }
    };

  // Get current location
  const getCurrentLocation = async (): Promise<Location.LocationObject> => {
    try {
      if (permissionStatus !== "granted") {
        const result = await requestPermissions();
        if (!result.success) {
          throw new Error("Location permission denied");
        }
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setCurrentLocation(location);
      return location;
    } catch (error) {
      console.error("Error getting current location:", error);
      throw error;
    }
  };

  // Watch location changes
  const watchLocation = async (
    callback: (location: Location.LocationObject) => void,
    options: WatchLocationOptions = {}
  ): Promise<Location.LocationSubscription> => {
    try {
      if (permissionStatus !== "granted") {
        const result = await requestPermissions();
        if (!result.success) {
          throw new Error("Location permission denied");
        }
      }

      const subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 1000,
          distanceInterval: 1,
          ...options,
        },
        callback
      );

      return subscription;
    } catch (error) {
      console.error("Error watching location:", error);
      throw error;
    }
  };

  // Open settings
  const openSettings = (): void => {
    Alert.alert(t.locationSettings, t.canEnableFromSettings, [
      { text: t.cancel, style: "cancel" },
      {
        text: t.settings,
        onPress: () => Linking.openSettings(),
      },
    ]);
  };

  // Show permission dialog with explanation
  const showPermissionDialog = (
    message: string = t.needsPermissionMessage
  ): void => {
    Alert.alert(t.locationPermission, message, [
      { text: t.later, style: "cancel" },
      {
        text: t.grantPermission,
        onPress: requestPermissions,
      },
    ]);
  };

  useEffect(() => {
    checkPermissions();
  }, []);

  return {
    permissionStatus,
    isLoading,
    currentLocation,
    isGranted: permissionStatus === "granted",
    isDenied: permissionStatus === "denied",
    checkPermissions,
    requestPermissions,
    requestBackgroundPermissions,
    getCurrentLocation,
    watchLocation,
    openSettings,
    showPermissionDialog,
  };
};
