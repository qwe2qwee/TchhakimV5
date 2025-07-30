import {
  otpErrorMessages,
  profileErrorMessages,
} from "@/constants/langs/AuthLang";
import { LangType, OtpError } from "@/types/authTypes";
import { ProductDisplay, UserProfile } from "@/types/product";
import * as Crypto from "expo-crypto";
import { supabase } from "../supabase";
import { UserImageInfo } from "../supabaseMssagesUserInfo";

// ===============================================
// Helper functions with improved error handling
// ===============================================

const getErrorMessage = (
  key: keyof typeof otpErrorMessages,
  lang: LangType
): string => {
  return otpErrorMessages[key][lang] || otpErrorMessages["default"][lang];
};

const getProfileErrorMessage = (
  key: keyof typeof profileErrorMessages,
  lang: LangType
): string => {
  return (
    profileErrorMessages[key][lang] ||
    profileErrorMessages["insert_error"][lang]
  );
};

const hashPassword = async (password: string): Promise<string> => {
  const digest = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    password,
    { encoding: Crypto.CryptoEncoding.HEX }
  );
  return digest;
};

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    type: string;
    originalError?: any;
  };
}

// ===============================================
// Auth Functions (Refactored with unified response)
// ===============================================

export const resendOtp = async (
  email: string,
  lang: LangType
): Promise<ApiResponse> => {
  try {
    const { data, error } = await supabase.auth.resend({
      type: "signup",
      email: email,
    });

    if (error) {
      let errorType = "unknown";
      let message = getErrorMessage("default", lang);

      if (error.message?.includes("rate limit")) {
        errorType = "rate_limit";
        message = getErrorMessage("rate_limit", lang);
      }

      return {
        success: false,
        error: {
          message,
          type: errorType,
          originalError: error,
        },
      };
    }

    return {
      success: true,
      data,
    };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getErrorMessage("network_error", lang),
        type: "network_error",
      },
    };
  }
};

export const verifyOtp = async (
  email: string,
  token: string,
  lang: LangType
): Promise<ApiResponse<any>> => {
  if (!token || token.length !== 6) {
    return {
      success: false,
      error: {
        message: getErrorMessage("invalid", lang),
        type: "invalid",
      },
    };
  }

  try {
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: "signup",
    });

    if (error) {
      let errorType = "unknown";
      let message = getErrorMessage("default", lang);

      if (error.message?.includes("expired")) {
        errorType = "expired";
        message = getErrorMessage("expired", lang);
      } else if (error.message?.includes("invalid")) {
        errorType = "invalid";
        message = getErrorMessage("invalid", lang);
      } else if (error.message?.includes("too many")) {
        errorType = "rate_limit";
        message = getErrorMessage("rate_limit", lang);
      }

      return {
        success: false,
        error: {
          message,
          type: errorType,
          originalError: error,
        },
      };
    }

    if (!data?.user) {
      return {
        success: false,
        error: {
          message: getErrorMessage("no_user_data", lang),
          type: "no_user_data",
        },
      };
    }

    return {
      success: true,
      data,
    };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getErrorMessage("network_error", lang),
        type: "network_error",
      },
    };
  }
};

export const sendOtpToEmail = async (
  email: string,
  lang: LangType
): Promise<ApiResponse<any>> => {
  try {
    const userStatus = await checkUserStatus(email, lang);

    if (userStatus.exists && !userStatus.confirmed) {
      return await resendOtp(email, lang);
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password: Math.random().toString(36).slice(-12),
      options: { emailRedirectTo: undefined },
    });

    if (error) {
      let errorType = "send_failed";
      let message = getErrorMessage("default", lang);

      if (error.message?.includes("already registered")) {
        return await resendOtp(email, lang);
      }

      return {
        success: false,
        error: {
          message,
          type: errorType,
          originalError: error,
        },
      };
    }

    return {
      success: true,
      data,
    };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getErrorMessage("network_error", lang),
        type: "network_error",
      },
    };
  }
};

export const checkUserStatus = async (email: string, lang: LangType) => {
  try {
    const { data: user, error } = await supabase.rpc("get_user_by_email", {
      user_email: email,
    });

    if (error) {
      return {
        exists: false,
        confirmed: false,
        error: {
          message: getProfileErrorMessage("user_verification_failed", lang),
          type: "fetch_error",
          originalError: error,
        },
      };
    }

    const userExists = Array.isArray(user) && user.length > 0;
    const userObject = userExists ? user[0] : null;

    return {
      exists: userExists,
      confirmed: userExists && !!userObject?.verified,
      error: null,
    };
  } catch (error) {
    return {
      exists: false,
      confirmed: false,
      error: {
        message: getProfileErrorMessage("user_verification_failed", lang),
        type: "network_error",
      },
    };
  }
};

export const createUserProfile = async (
  user: any,
  userData: { name: string; phone: string },
  lang: LangType
): Promise<ApiResponse<UserProfile>> => {
  if (!user?.id) {
    return {
      success: false,
      error: {
        message: getProfileErrorMessage("invalid_user_data", lang),
        type: "invalid_user_data",
      },
    };
  }

  try {
    const { data: existingUser, error: fetchError } = await supabase
      .from("users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (fetchError && fetchError.code !== "PGRST116") {
      return {
        success: false,
        error: {
          message: getProfileErrorMessage("user_verification_failed", lang),
          type: "fetch_error",
          originalError: fetchError,
        },
      };
    }

    if (existingUser) {
      return await getUserProfile(user.id, lang);
    }

    if (!userData.name?.trim()) {
      return {
        success: false,
        error: {
          message: getProfileErrorMessage("name_required", lang),
          type: "validation_error",
        },
      };
    }

    if (!userData.phone?.trim()) {
      return {
        success: false,
        error: {
          message: getProfileErrorMessage("phone_required", lang),
          type: "validation_error",
        },
      };
    }

    const tempPassword = Math.random().toString(36).slice(-12);
    const hashedPassword = await hashPassword(tempPassword);

    const { data: insertData, error: insertError } = await supabase
      .from("users")
      .insert({
        user_id: user.id,
        email: user.email || "",
        full_name: userData.name.trim(),
        phone: userData.phone.trim(),
        password_hash: hashedPassword,
        user_type: "normal",
        profile_image:
          "https://wwiardpxzlahglfmknmc.supabase.co/storage/v1/object/public/profileimage//freepik__adjust__15308.png",
        verified: true,
        rating_avg: 0.0,
        followers_count: 0,
        views_count: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select("*")
      .single();

    if (insertError) {
      let errorMessage = getProfileErrorMessage("insert_error", lang);
      let errorType = "insert_error";

      if (insertError.code === "23505") {
        errorMessage = getProfileErrorMessage("user_exists", lang);
        errorType = "user_exists";
      } else if (insertError.code === "23502") {
        errorMessage = getProfileErrorMessage("missing_data", lang);
        errorType = "missing_data";
      }

      return {
        success: false,
        error: {
          message: errorMessage,
          type: errorType,
          originalError: insertError,
        },
      };
    }

    return {
      success: true,
      data: insertData as UserProfile,
    };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getProfileErrorMessage("creation_failed", lang),
        type: "unexpected_error",
      },
    };
  }
};

export const completeOtpRegistration = async (
  email: string,
  token: string,
  userData: { name: string; phone: string },
  lang: LangType
): Promise<ApiResponse<{ user: any; profile: UserProfile }>> => {
  try {
    const otpResponse = await verifyOtp(email, token, lang);

    if (!otpResponse.success || !otpResponse.data?.user) {
      return {
        success: false,
        error: otpResponse.error || {
          message: getErrorMessage("default", lang),
          type: "default",
        },
      };
    }

    const profileResponse = await createUserProfile(
      otpResponse.data.user,
      userData,
      lang
    );

    if (!profileResponse.success) {
      return {
        success: false,
        error: profileResponse.error,
      };
    }

    return {
      success: true,
      data: {
        user: otpResponse.data.user,
        profile: profileResponse.data as UserProfile,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getErrorMessage("signup_failed", lang),
        type: "registration_error",
      },
    };
  }
};

export const validateUserData = (
  userData: { name: string; phone: string },
  lang: LangType
): OtpError | null => {
  if (!userData.name || userData.name.trim().length === 0) {
    return {
      message: getProfileErrorMessage("name_required", lang),
      type: "validation_error",
    };
  }

  if (userData.name.trim().length < 2) {
    return {
      message: getProfileErrorMessage("name_required", lang),
      type: "validation_error",
    };
  }

  if (!userData.phone || userData.phone.trim().length === 0) {
    return {
      message: getProfileErrorMessage("phone_required", lang),
      type: "validation_error",
    };
  }

  const phoneRegex = /^[+]?[\d\s\-\(\)]{8,}$/;
  if (!phoneRegex.test(userData.phone.trim())) {
    return {
      message: getProfileErrorMessage("phone_required", lang),
      type: "validation_error",
    };
  }

  return null;
};

export const insertUserAfterOtpVerification = async (
  user: any,
  form: any,
  lang: LangType
): Promise<ApiResponse<UserProfile>> => {
  return createUserProfile(
    user,
    {
      name: form.name,
      phone: form.phone,
    },
    lang
  );
};

export const signInWithEmail = async (
  email: string,
  password: string,
  lang: LangType
): Promise<ApiResponse> => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      let errorType = "default";
      let message = getErrorMessage("default", lang);

      if (error.message?.includes("Invalid login credentials")) {
        errorType = "invalid_credentials";
      } else if (error.message?.includes("rate limit")) {
        errorType = "rate_limit";
        message = getErrorMessage("rate_limit", lang);
      } else if (error.message?.includes("User not found")) {
        errorType = "user_not_found";
      }

      return {
        success: false,
        error: {
          message,
          type: errorType,
          originalError: error,
        },
      };
    }

    return {
      success: true,
      data,
    };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getErrorMessage("network_error", lang),
        type: "network_error",
      },
    };
  }
};

export const getUserProfile = async (
  userId: string,
  lang: LangType
): Promise<ApiResponse<UserProfile>> => {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (error) {
      return {
        success: false,
        error: {
          message: getProfileErrorMessage("fetch_error", lang),
          type: "fetch_error",
          originalError: error,
        },
      };
    }

    return {
      success: true,
      data: data as UserProfile,
    };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getProfileErrorMessage("fetch_error", lang),
        type: "network_error",
      },
    };
  }
};

export const getBasicUserInfo = async (
  userId: string,
  lang: LangType
): Promise<ApiResponse<UserImageInfo>> => {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("full_name, profile_image, phone")
      .eq("user_id", userId)
      .single();

    if (error) {
      return {
        success: false,
        error: {
          message: getProfileErrorMessage("fetch_error", lang),
          type: "fetch_error",
          originalError: error,
        },
      };
    }

    return {
      success: true,
      data: {
        fullName: data.full_name,
        imageFilename: data.profile_image,
        phone: data.phone,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getProfileErrorMessage("fetch_error", lang),
        type: "network_error",
      },
    };
  }
};

export const signUpWithEmail = async (
  email: string,
  password: string
): Promise<ApiResponse> => {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: undefined },
    });

    if (error) {
      return {
        success: false,
        error: {
          message: "Signup failed",
          type: "signup_failed",
          originalError: error,
        },
      };
    }

    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: {
        message: "Network error during signup",
        type: "network_error",
      },
    };
  }
};

export const signOut = async (): Promise<ApiResponse> => {
  try {
    const { error } = await supabase.auth.signOut();

    if (error) {
      return {
        success: false,
        error: {
          message: "Sign out failed",
          type: "signout_failed",
          originalError: error,
        },
      };
    }

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: {
        message: "Network error during signout",
        type: "network_error",
      },
    };
  }
};

export const verifyResetOtp = async (
  email: string,
  token: string,
  lang: LangType
): Promise<ApiResponse<any>> => {
  try {
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: "recovery",
    });

    if (error || !data?.user) {
      return {
        success: false,
        error: {
          message: getErrorMessage("invalid", lang),
          type: "invalid",
          originalError: error,
        },
      };
    }

    return {
      success: true,
      data: data.user,
    };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getErrorMessage("network_error", lang),
        type: "network_error",
      },
    };
  }
};

export const resetPasswordAfterOtp = async (
  newPassword: string,
  lang: LangType
): Promise<ApiResponse> => {
  try {
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      return {
        success: false,
        error: {
          message: getErrorMessage("default", lang),
          type: "password_reset_failed",
          originalError: error,
        },
      };
    }

    return {
      success: true,
      data,
    };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getErrorMessage("network_error", lang),
        type: "network_error",
      },
    };
  }
};

export const sendOtpToReset = async (
  email: string,
  lang: LangType
): Promise<ApiResponse> => {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email);

    if (error) {
      return {
        success: false,
        error: {
          message: getErrorMessage("send_failed", lang),
          type: "send_failed",
          originalError: error,
        },
      };
    }

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getErrorMessage("network_error", lang),
        type: "network_error",
      },
    };
  }
};

export const checkUserExists = async (
  userId: string,
  lang: LangType
): Promise<ApiResponse<boolean>> => {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("user_id")
      .eq("user_id", userId)
      .single();

    if (error && error.code !== "PGRST116") {
      return {
        success: false,
        error: {
          message: getProfileErrorMessage("fetch_error", lang),
          type: "fetch_error",
          originalError: error,
        },
      };
    }

    return {
      success: true,
      data: !!data,
    };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getProfileErrorMessage("fetch_error", lang),
        type: "network_error",
      },
    };
  }
};

export const getUserPresence = async (
  userId: string,
  lang: LangType
): Promise<
  ApiResponse<{ lastSeen: string | null; isOnline: boolean | null }>
> => {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("last_seen, is_online")
      .eq("user_id", userId)
      .single();

    if (error) {
      return {
        success: false,
        error: {
          message: getProfileErrorMessage("fetch_error", lang),
          type: "fetch_error",
          originalError: error,
        },
      };
    }

    return {
      success: true,
      data: {
        lastSeen: data?.last_seen || null,
        isOnline: data?.is_online || null,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getProfileErrorMessage("fetch_error", lang),
        type: "network_error",
      },
    };
  }
};

export const updateUserProfile = async (
  userId: string,
  updates: Partial<{
    full_name: string;
    city: string;
    bio: string;
    profile_image: string;
    gender: "male" | "female";
    birth_day: string;
  }>,
  lang: LangType
): Promise<ApiResponse<UserProfile>> => {
  try {
    const { data, error } = await supabase
      .from("users")
      .update(updates)
      .eq("user_id", userId)
      .select("*")
      .single();

    if (error) {
      return {
        success: false,
        error: {
          message: getProfileErrorMessage("update_failed", lang),
          type: "update_error",
          originalError: error,
        },
      };
    }

    return {
      success: true,
      data: data as UserProfile,
    };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getProfileErrorMessage("update_failed", lang),
        type: "network_error",
      },
    };
  }
};

export const updateUserStats = async (
  userId: string,
  stats: {
    followers_count?: number;
    views_count?: number;
    rating_avg?: number;
  },
  lang: LangType
): Promise<ApiResponse<any>> => {
  try {
    const { data, error } = await supabase
      .from("users")
      .update(stats)
      .eq("user_id", userId)
      .select("followers_count, views_count, rating_avg")
      .single();

    if (error) {
      return {
        success: false,
        error: {
          message: getProfileErrorMessage("update_failed", lang),
          type: "update_error",
          originalError: error,
        },
      };
    }

    return {
      success: true,
      data,
    };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getProfileErrorMessage("update_failed", lang),
        type: "network_error",
      },
    };
  }
};

export const getUserStats = async (
  userId: string,
  lang: LangType
): Promise<ApiResponse<any>> => {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("followers_count, views_count, rating_avg")
      .eq("user_id", userId)
      .single();

    if (error) {
      return {
        success: false,
        error: {
          message: getProfileErrorMessage("fetch_error", lang),
          type: "fetch_error",
          originalError: error,
        },
      };
    }

    return {
      success: true,
      data,
    };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getProfileErrorMessage("fetch_error", lang),
        type: "network_error",
      },
    };
  }
};

// ===============================
// FOLLOW SYSTEM HELPERS (with unified response)
// ===============================

// أنواع اللغة (حسب تعريفك)

// شكل الخطأ الموحد
export interface ApiError {
  message: string;
  type: string;
  originalError?: any;
}

// شكل الرد العام لجميع الدوال

// نوع بيانات المستخدم في getFollowers/getFollowing (مبسط حسب البيانات المتوقعة)
export interface FollowerUser {
  user_id: string;
  full_name: string;
  profile_image?: string | null;
  city?: string | null;
  // ممكن تضيف المزيد حسب بيانات الـ RPC ترجعها
}

// نوع بيانات المنتجات في getProductsByUser
export interface ProductSummary {
  product_id: string;
  title: string;
  price: number;
  status: string; // product_status_enum كسلسلة نصية
  created_at: string; // ISO date string
  main_image_url?: string | null;
}

export const followUser = async (
  followerId: string,
  followedId: string,
  lang: LangType
): Promise<ApiResponse> => {
  try {
    const { error } = await supabase.rpc("follow_user", {
      follower: followerId,
      followed: followedId,
    });

    if (error) {
      return {
        success: false,
        error: {
          message: getErrorMessage("default", lang),
          type: "follow_failed",
          originalError: error,
        },
      };
    }

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getErrorMessage("network_error", lang),
        type: "network_error",
      },
    };
  }
};

export const unfollowUser = async (
  followerId: string,
  followedId: string,
  lang: LangType
): Promise<ApiResponse> => {
  try {
    const { error } = await supabase.rpc("unfollow_user", {
      follower: followerId,
      followed: followedId,
    });

    if (error) {
      return {
        success: false,
        error: {
          message: getErrorMessage("default", lang),
          type: "unfollow_failed",
          originalError: error,
        },
      };
    }

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getErrorMessage("network_error", lang),
        type: "network_error",
      },
    };
  }
};

export const getFollowers = async (
  userId: string,
  lang: LangType
): Promise<ApiResponse<FollowerUser[]>> => {
  try {
    const { data, error } = await supabase.rpc("get_followers", {
      p_user_id: userId,
    });

    console.log(data);

    if (error) {
      return {
        success: false,
        error: {
          message: getProfileErrorMessage("fetch_error", lang),
          type: "fetch_error",
          originalError: error,
        },
      };
    }

    return {
      success: true,
      data: data ?? [],
    };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getProfileErrorMessage("fetch_error", lang),
        type: "network_error",
      },
    };
  }
};

const PAGE_SIZE = 20;

export const getFollowing = async (
  userId: string,
  lang: LangType,
  page: number = 1
): Promise<ApiResponse<FollowerUser[]>> => {
  const from = (page - 1) * PAGE_SIZE;

  try {
    const { data, error } = await supabase.rpc("get_following", {
      p_user_id: userId,
      p_limit: PAGE_SIZE,
      p_offset: from,
    });

    if (error) {
      return {
        success: false,
        error: {
          message: getProfileErrorMessage("fetch_error", lang),
          type: "fetch_error",
          originalError: error,
        },
      };
    }

    return {
      success: true,
      data: data ?? [],
    };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getProfileErrorMessage("fetch_error", lang),
        type: "network_error",
      },
    };
  }
};

export const isFollowing = async (
  followerId: string,
  followedId: string,
  lang: LangType
): Promise<ApiResponse<boolean>> => {
  try {
    const { data, error } = await supabase.rpc("is_following", {
      follower: followerId,
      followed: followedId,
    });

    if (error) {
      return {
        success: false,
        error: {
          message: getProfileErrorMessage("fetch_error", lang),
          type: "fetch_error",
          originalError: error,
        },
      };
    }

    return {
      success: true,
      data: !!data,
    };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getProfileErrorMessage("fetch_error", lang),
        type: "network_error",
      },
    };
  }
};

export const countFollowers = async (
  userId: string,
  lang: LangType
): Promise<ApiResponse<number>> => {
  try {
    const { data, error } = await supabase.rpc("count_followers", {
      user_id: userId,
    });

    if (error) {
      return {
        success: false,
        error: {
          message: getProfileErrorMessage("fetch_error", lang),
          type: "fetch_error",
          originalError: error,
        },
      };
    }

    return {
      success: true,
      data: data ?? 0,
    };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getProfileErrorMessage("fetch_error", lang),
        type: "network_error",
      },
    };
  }
};

export const countFollowing = async (
  userId: string,
  lang: LangType
): Promise<ApiResponse<number>> => {
  try {
    const { data, error } = await supabase.rpc("count_following", {
      user_id: userId,
    });

    if (error) {
      return {
        success: false,
        error: {
          message: getProfileErrorMessage("fetch_error", lang),
          type: "fetch_error",
          originalError: error,
        },
      };
    }

    return {
      success: true,
      data: data ?? 0,
    };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getProfileErrorMessage("fetch_error", lang),
        type: "network_error",
      },
    };
  }
};

export const getProductsByUser = async (
  userId: string,
  lang: LangType,
  offset: number = 0,
  limit: number = 20
): Promise<ApiResponse<ProductDisplay[]>> => {
  try {
    const {
      data: rows,
      count,
      error,
    } = await supabase
      .from("products")
      .select(
        `
        product_id, title, description, price, condition, is_featured, is_negotiable,
        status, created_at, updated_at, location,
        main_category_id, sub_category_id, sub_sub_category_id,
        product_images(image_url),
        users:user_id (
          user_id,
          full_name,
          profile_image,
          phone
        )
      `,
        { count: "exact" }
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    const formatted: ProductDisplay[] = (rows ?? []).map((row) => {
      const user = Array.isArray(row.users) ? row.users[0] : row.users;
      return {
        id: row.product_id,
        title: row.title,
        description: row.description,
        price: row.price,
        condition: row.condition,
        is_featured: row.is_featured,
        is_negotiable: row.is_negotiable,
        status: row.status,
        created_at: row.created_at,
        updated_at: row.updated_at,
        city: row.location,
        images: row.product_images?.map((img) => img.image_url) || [],
        owner: {
          id: user?.user_id ?? "",
          fullName: user?.full_name ?? "Unknown",
          profileImage: user?.profile_image ?? null,
          phone: user?.phone ?? null,
        },
        main_category_id: row.main_category_id,
        sub_category_id: row.sub_category_id,
        sub_sub_category_id: row.sub_sub_category_id,
      };
    });

    const nextOffset = rows?.length === limit ? offset + limit : null;

    if (error) {
      return {
        success: false,
        error: {
          message: getProfileErrorMessage("fetch_error", lang),
          type: "fetch_error",
          originalError: error,
        },
      };
    }

    return {
      success: true,
      data: formatted ?? [],
    };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getProfileErrorMessage("network_error", lang),
        type: "network_error",
      },
    };
  }
};

export const updateUserInfo = async (
  userId: string,
  data: {
    full_name?: string;
    city?: string;
    gender?: "male" | "female";
    birth_day?: string;
    bio?: string;
    profile_image?: string;
  },
  lang: LangType
): Promise<ApiResponse> => {
  try {
    const { error } = await supabase
      .from("users")
      .update(data)
      .eq("user_id", userId);

    if (error) {
      return {
        success: false,
        error: {
          message: getProfileErrorMessage("update_failed", lang),
          type: "update_error",
          originalError: error,
        },
      };
    }

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getProfileErrorMessage("update_failed", lang),
        type: "network_error",
      },
    };
  }
};

// ===============================
// Additional functions
// ===============================

export const getCurrentUser = async (
  lang: LangType
): Promise<ApiResponse<any>> => {
  try {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error) {
      return {
        success: false,
        error: {
          message: getProfileErrorMessage("fetch_error", lang),
          type: "fetch_error",
          originalError: error,
        },
      };
    }

    return {
      success: true,
      data: user,
    };
  } catch (error) {
    return {
      success: false,
      error: {
        message: getProfileErrorMessage("fetch_error", lang),
        type: "network_error",
      },
    };
  }
};

export const handleUserProfile = async (
  user: any,
  lang: LangType
): Promise<ApiResponse<boolean>> => {
  return checkUserExists(user.id, lang);
};
