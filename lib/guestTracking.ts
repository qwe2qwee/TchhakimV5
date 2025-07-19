import * as Application from "expo-application";
import * as Device from "expo-device";
import * as Location from "expo-location";
import { Platform } from "react-native";
import { supabase } from "./supabase";

export interface GuestUser {
  guest_id: string;
  device_id: string;
  ip_address?: string;
  latitude?: number;
  longitude?: number;
  location_accuracy?: number;
  location_timestamp?: string;
}

const getDeviceId = async (): Promise<string> => {
  if (Platform.OS === "android") {
    return Application.getAndroidId() || "";
  } else if (Platform.OS === "ios") {
    const iosId = await Application.getIosIdForVendorAsync();
    return iosId || "";
  }
  return Device.modelName || "unknown";
};

const getUserAgent = (): string => {
  return `${Platform.OS} ${Platform.Version} - ${Device.modelName}`;
};

const getIpAddress = async (): Promise<string | null> => {
  try {
    const response = await fetch("https://api.ipify.org?format=json");
    const data = await response.json();
    return data.ip;
  } catch (error) {
    console.error("Error getting IP address:", error);
    return null;
  }
};

const getLocationIfPermitted = async (): Promise<{
  latitude?: number;
  longitude?: number;
  accuracy?: number;
} | null> => {
  try {
    const { status } = await Location.getForegroundPermissionsAsync();

    if (status !== "granted") {
      console.log(
        "Location permission not granted, skipping location recording"
      );
      return null;
    }

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    return {
      latitude: location.coords.latitude ?? undefined,
      longitude: location.coords.longitude ?? undefined,
      accuracy: location.coords.accuracy ?? undefined,
    };
  } catch (error) {
    console.error("Error getting location:", error);
    return null;
  }
};

export const checkExistingGuest = async (): Promise<GuestUser | null> => {
  try {
    const device_id = await getDeviceId();

    const { data: existingGuest } = await supabase
      .from("guests")
      .select(
        "guest_id, device_id, latitude, longitude, location_accuracy, location_timestamp"
      )
      .eq("device_id", device_id)
      .single();

    return existingGuest;
  } catch (error) {
    console.error("Error checking existing guest:", error);
    return null;
  }
};

export const registerGuest = async (): Promise<GuestUser | null> => {
  try {
    const device_id = await getDeviceId();
    const user_agent = getUserAgent();

    const existingGuest = await checkExistingGuest();
    if (existingGuest) {
      return existingGuest;
    }

    const locationData = await getLocationIfPermitted();

    const guestData: any = {
      device_id,
      user_agent,
    };

    if (locationData) {
      guestData.latitude = locationData.latitude ?? undefined;
      guestData.longitude = locationData.longitude ?? undefined;
      guestData.location_accuracy = locationData.accuracy ?? undefined;
      guestData.location_timestamp = new Date().toISOString();
    }

    const { data: newGuest, error } = await supabase
      .from("guests")
      .insert([guestData])
      .select(
        "guest_id, device_id, latitude, longitude, location_accuracy, location_timestamp"
      )
      .single();

    if (error) {
      console.error("Error registering guest:", error);
      return null;
    }

    return newGuest;
  } catch (error) {
    console.error("Error in registerGuest:", error);
    return null;
  }
};

export const updateGuestLocation = async (
  guest_id: string
): Promise<boolean> => {
  try {
    const locationData = await getLocationIfPermitted();

    if (!locationData) {
      console.log("No location data available, skipping update");
      return false;
    }

    const { error } = await supabase
      .from("guests")
      .update({
        latitude: locationData.latitude ?? undefined,
        longitude: locationData.longitude ?? undefined,
        location_accuracy: locationData.accuracy ?? undefined,
        location_timestamp: new Date().toISOString(),
      })
      .eq("guest_id", guest_id);

    if (error) {
      console.error("Error updating guest location:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error in updateGuestLocation:", error);
    return false;
  }
};

export const recordGuestFollowAttempt = async (
  guest_id: string,
  target_user_id: string
): Promise<boolean> => {
  try {
    const { error } = await supabase.from("guest_follow_attempts").insert([
      {
        guest_id,
        target_user_id,
      },
    ]);

    return !error;
  } catch (error) {
    console.error("Error recording follow attempt:", error);
    return false;
  }
};

export const isLocationAvailable = async (): Promise<boolean> => {
  try {
    const { status } = await Location.getForegroundPermissionsAsync();
    return status === "granted";
  } catch (error) {
    return false;
  }
};
