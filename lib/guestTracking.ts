import * as Application from "expo-application";
import * as Device from "expo-device";
import { Platform } from "react-native";
import { supabase } from "./supabase";

export interface GuestUser {
  guest_id: string;
  device_id: string;
  ip_address?: string;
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

export const checkExistingGuest = async (): Promise<GuestUser | null> => {
  try {
    const device_id = await getDeviceId();

    // Check if this device is already registered
    const { data: existingGuest } = await supabase
      .from("guests")
      .select("guest_id, device_id")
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

    // Check if this device is already registered
    const existingGuest = await checkExistingGuest();
    if (existingGuest) {
      return existingGuest;
    }

    // Register new guest
    const { data: newGuest, error } = await supabase
      .from("guests")
      .insert([
        {
          device_id,
          user_agent,
        },
      ])
      .select("guest_id, device_id")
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
