import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import * as Crypto from "expo-crypto";
import "react-native-url-polyfill/auto";

// Replace these with your Supabase values
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || "";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Types
export interface UserProfile {
  user_id: string;
  full_name: string;
  email: string;
  phone: string;
  password_hash: string;
  user_type: "normal" | "premium"; // Assuming these are the main types for your app
  profile_image?: string;
  city?: string;
  bio?: string;
  verified: boolean;
  rating_avg: number;
  followers_count: number;
  views_count: number;
  created_at: string;
  updated_at: string;
}

// Helper to standardize Supabase responses
function wrap<T>(
  promise: Promise<{ data: T; error: any }>
): Promise<{ data: T | null; error: any | null }> {
  return promise.then(({ data, error }) => ({ data: data ?? null, error }));
}

// Simple hash function using SHA256
const hashPassword = async (password: string): Promise<string> => {
  const digest = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    password,
    { encoding: Crypto.CryptoEncoding.HEX }
  );
  return digest;
};

// Auth functions
export const signUpWithEmail = async (email: string, password: string) => {
  return wrap(
    supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: undefined, // We're handling verification via OTP
      },
    })
  );
};

export const signInWithEmail = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { data, error };
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

export const getCurrentUser = async () => {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  return { user, error };
};

// Send OTP for new user signup
export const sendOtpToEmail = async (email: string) => {
  try {
    // First try to sign up the user (this will send OTP)
    const { data, error } = await supabase.auth.signUp({
      email,
      password: Math.random().toString(36).slice(-12), // Temporary password
      options: {
        emailRedirectTo: undefined, // We're handling verification via OTP
      },
    });

    if (error) {
      // If user already exists, try to resend OTP
      if (error.message?.includes("already registered")) {
        const { data: resendData, error: resendError } =
          await supabase.auth.resend({
            type: "signup",
            email: email,
          });
        return { data: resendData, error: resendError };
      }
      return { data: null, error };
    }

    return { data, error: null };
  } catch (error) {
    console.error("Send OTP error:", error);
    return { data: null, error };
  }
};

// Verify OTP function with better error handling
export const verifyOtp = async (email: string, token: string) => {
  try {
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: "signup",
    });

    if (error) {
      console.error("OTP verification error:", error);
      return { data: null, error };
    }

    if (!data?.user) {
      return {
        data: null,
        error: { message: "No user returned after verification" },
      };
    }

    console.log("OTP verification successful:", data.user);
    return { data, error: null };
  } catch (error) {
    console.error("OTP verification exception:", error);
    return { data: null, error };
  }
};

// User Profile Management Functions

// Get user profile from database
export const getUserProfile = async (
  userId: string
): Promise<{ profile: UserProfile | null; error: any | null }> => {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (error) {
      console.error("Error fetching user profile:", error);
      return { profile: null, error };
    }

    return { profile: data as UserProfile, error: null };
  } catch (error) {
    console.error("Exception fetching user profile:", error);
    return { profile: null, error };
  }
};

// Create user profile after successful OTP verification
export const createUserProfile = async (
  user: any,
  userData: { name: string; phone: string }
): Promise<{ profile: UserProfile | null; error: any | null }> => {
  if (!user || !user.id) {
    console.error("Invalid user object:", user);
    return { profile: null, error: { message: "Invalid user data provided." } };
  }

  console.log("Starting user profile creation for:", user.id);

  try {
    // First check if user already exists in our custom users table
    const { data: existingUser, error: fetchError } = await supabase
      .from("users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (fetchError && fetchError.code !== "PGRST116") {
      // PGRST116 = no rows returned
      console.error("Error checking existing user:", fetchError);
      return { profile: null, error: fetchError };
    }

    if (existingUser) {
      console.log("User already exists in database");
      // Return existing user profile
      return await getUserProfile(user.id);
    }

    // Generate temporary password hash for users table
    const tempPassword = Math.random().toString(36).slice(-12);
    const hashedPassword = await hashPassword(tempPassword);

    // Insert new user into custom users table
    console.log("Inserting new user into database:", {
      user_id: user.id,
      email: user.email,
      full_name: userData.name,
      phone: userData.phone,
    });

    const { data: insertData, error: insertError } = await supabase
      .from("users")
      .insert({
        user_id: user.id,
        email: user.email || "", // Use email from auth user
        full_name: userData.name,
        phone: userData.phone,
        password_hash: hashedPassword,
        user_type: "normal", // Default user type for app users
        profile_image:
          "https://wwiardpxzlahglfmknmc.supabase.co/storage/v1/object/public/profileimage//freepik__adjust__15308.png",
        verified: true, // Since they verified via OTP
        rating_avg: 0.0,
        followers_count: 0,
        views_count: 0,
      })
      .select("*")
      .single();

    if (insertError) {
      console.error("Insert error:", insertError);
      return { profile: null, error: insertError };
    }

    console.log("User successfully inserted into database:", insertData);
    return { profile: insertData as UserProfile, error: null };
  } catch (error) {
    console.error("User profile creation failed:", error);
    return {
      profile: null,
      error: typeof error === "string" ? { message: error } : error,
    };
  }
};

// Update user profile
export const updateUserProfile = async (
  userId: string,
  updates: Partial<
    Omit<UserProfile, "user_id" | "created_at" | "updated_at" | "password_hash">
  >
): Promise<{ profile: UserProfile | null; error: any | null }> => {
  try {
    // Remove any undefined values and password_hash for security
    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, value]) => value !== undefined)
    );

    // Remove sensitive fields that shouldn't be updated directly
    delete cleanUpdates.password_hash;
    delete cleanUpdates.user_id;
    delete cleanUpdates.created_at;
    delete cleanUpdates.updated_at;

    const { data, error } = await supabase
      .from("users")
      .update(cleanUpdates)
      .eq("user_id", userId)
      .select("*")
      .single();

    if (error) {
      console.error("Error updating user profile:", error);
      return { profile: null, error };
    }

    return { profile: data as UserProfile, error: null };
  } catch (error) {
    console.error("Exception updating user profile:", error);
    return { profile: null, error };
  }
};

// Check if user exists in our database
export const checkUserExists = async (
  userId: string
): Promise<{ exists: boolean; error: any | null }> => {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("user_id")
      .eq("user_id", userId)
      .single();

    if (error && error.code !== "PGRST116") {
      // PGRST116 = no rows returned, which means user doesn't exist
      return { exists: false, error };
    }

    return { exists: !!data, error: null };
  } catch (error) {
    console.error("Exception checking user existence:", error);
    return { exists: false, error };
  }
};

// Get user stats (followers, views, etc.)
export const getUserStats = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("followers_count, views_count, rating_avg")
      .eq("user_id", userId)
      .single();

    if (error) {
      console.error("Error fetching user stats:", error);
      return { stats: null, error };
    }

    return { stats: data, error: null };
  } catch (error) {
    console.error("Exception fetching user stats:", error);
    return { stats: null, error };
  }
};

// Update user stats
export const updateUserStats = async (
  userId: string,
  stats: {
    followers_count?: number;
    views_count?: number;
    rating_avg?: number;
  }
) => {
  try {
    const { data, error } = await supabase
      .from("users")
      .update(stats)
      .eq("user_id", userId)
      .select("followers_count, views_count, rating_avg")
      .single();

    if (error) {
      console.error("Error updating user stats:", error);
      return { stats: null, error };
    }

    return { stats: data, error: null };
  } catch (error) {
    console.error("Exception updating user stats:", error);
    return { stats: null, error };
  }
};

// Helper function to check if user profile exists (legacy support)
export const handleUserProfile = async (user: any) => {
  const { exists, error } = await checkUserExists(user.id);
  return { exists, error };
};

// Resend OTP functionality
export const resendOtp = async (email: string) => {
  return supabase.auth.resend({
    type: "signup",
    email: email,
  });
};

// Insert user after OTP verification (legacy support - use createUserProfile instead)
export const insertUserAfterOtpVerification = async (user: any, form: any) => {
  return createUserProfile(user, { name: form.name, phone: form.phone });
};
