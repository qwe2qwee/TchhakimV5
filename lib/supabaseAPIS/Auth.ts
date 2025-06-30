import { UserProfile } from "@/types/product";
import * as Crypto from "expo-crypto";
import { supabase } from "../supabase";
import { UserImageInfo } from "../supabaseMssagesUserInfo";

// Simple hash function using SHA256
const hashPassword = async (password: string): Promise<string> => {
  const digest = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    password,
    { encoding: Crypto.CryptoEncoding.HEX }
  );
  return digest;
};

// Helper to standardize Supabase responses
function wrap<T>(
  promise: Promise<{ data: T; error: any }>
): Promise<{ data: T | null; error: any | null }> {
  return promise.then(({ data, error }) => ({ data: data ?? null, error }));
}

// ===============================
// AUTH AND PROFILE MANAGEMENT
// ===============================

// Auth functions (existing code)
export const signUpWithEmail = async (email: string, password: string) => {
  return wrap(
    supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: undefined,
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

export const getUserPresence = async (
  userId: string
): Promise<{
  lastSeen: string | null;
  isOnline: boolean | null;
  error: any;
}> => {
  const { data, error } = await supabase
    .from("users")
    .select("last_seen, is_online")
    .eq("user_id", userId)
    .single();

  if (error) {
    console.error("Error fetching user presence:", error);
    return { lastSeen: null, isOnline: null, error };
  }

  return {
    lastSeen: data?.last_seen,
    isOnline: data?.is_online,
    error: null,
  };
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
    const { data, error } = await supabase.auth.signUp({
      email,
      password: Math.random().toString(36).slice(-12),
      options: {
        emailRedirectTo: undefined,
      },
    });

    if (error) {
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

// User Profile Management Functions (existing code)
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
    const { data: existingUser, error: fetchError } = await supabase
      .from("users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (fetchError && fetchError.code !== "PGRST116") {
      console.error("Error checking existing user:", fetchError);
      return { profile: null, error: fetchError };
    }

    if (existingUser) {
      console.log("User already exists in database");
      return await getUserProfile(user.id);
    }

    const tempPassword = Math.random().toString(36).slice(-12);
    const hashedPassword = await hashPassword(tempPassword);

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
        email: user.email || "",
        full_name: userData.name,
        phone: userData.phone,
        password_hash: hashedPassword,
        user_type: "normal",
        profile_image:
          "https://wwiardpxzlahglfmknmc.supabase.co/storage/v1/object/public/profileimage//freepik__adjust__15308.png",
        verified: true,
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

export const updateUserProfile = async (
  userId: string,
  updates: Partial<
    Omit<UserProfile, "user_id" | "created_at" | "updated_at" | "password_hash">
  >
): Promise<{ profile: UserProfile | null; error: any | null }> => {
  try {
    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, value]) => value !== undefined)
    );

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

// get user name and image by userId
export async function getUserNameAndImageFilenameById(
  userId: string
): Promise<UserImageInfo | null> {
  const { data, error } = await supabase
    .from("users")
    .select("full_name, profile_image ,phone")
    .eq("user_id", userId)
    .single();

  if (error) {
    console.error("Failed to fetch user:", error.message);
    return null;
  }

  const fullName = data.full_name;
  const imageFilename = data.profile_image;
  const phone = data.phone;

  return {
    fullName,
    imageFilename,
    phone,
  };
}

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
      return { exists: false, error };
    }

    return { exists: !!data, error: null };
  } catch (error) {
    console.error("Exception checking user existence:", error);
    return { exists: false, error };
  }
};

// Legacy support functions
export const handleUserProfile = async (user: any) => {
  const { exists, error } = await checkUserExists(user.id);
  return { exists, error };
};

export const insertUserAfterOtpVerification = async (user: any, form: any) => {
  return createUserProfile(user, { name: form.name, phone: form.phone });
};

export const resendOtp = async (email: string) => {
  return supabase.auth.resend({
    type: "signup",
    email: email,
  });
};

// ===============================
// FOLLOW SYSTEM HELPERS
// ===============================

// لعمل متابعة مستخدم لمستخدم آخر
export const followUser = async (followerId: string, followedId: string) => {
  const { error } = await supabase.rpc("follow_user", {
    follower: followerId,
    followed: followedId,
  });
  return { success: !error, error };
};

//لإلغاء المتابعة

export const unfollowUser = async (followerId: string, followedId: string) => {
  const { error } = await supabase.rpc("unfollow_user", {
    follower: followerId,
    followed: followedId,
  });
  return { success: !error, error };
};

// لجلب قائمة المتابعين للمستخدم

export const getFollowers = async (userId: string) => {
  const { data, error } = await supabase.rpc("get_followers", {
    user_id: userId,
  });
  return { followers: data ?? [], error };
};

// لجلب قائمة من يتابعهم المستخدم
export const getFollowing = async (userId: string) => {
  const { data, error } = await supabase.rpc("get_following", {
    user_id: userId,
  });
  return { following: data ?? [], error };
};

// للتأكد إذا كان مستخدم يتابع مستخدم آخر
export const isFollowing = async (
  followerId: string,
  followedId: string
): Promise<{ isFollowing: boolean; error: any }> => {
  const { data, error } = await supabase.rpc("is_following", {
    follower: followerId,
    followed: followedId,
  });
  return { isFollowing: !!data, error };
};

// لحساب عدد المتابعين

export const countFollowers = async (userId: string) => {
  const { data, error } = await supabase.rpc("count_followers", {
    user_id: userId,
  });
  return { count: data ?? 0, error };
};

// لحساب عدد المتابَعين من قبل المستخدم
export const countFollowing = async (userId: string) => {
  const { data, error } = await supabase.rpc("count_following", {
    user_id: userId,
  });
  return { count: data ?? 0, error };
};
