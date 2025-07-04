import {
  otpErrorMessages,
  profileErrorMessages,
} from "@/constants/langs/AuthLang";
import { UserProfile } from "@/types/product";
import * as Crypto from "expo-crypto";
import { supabase } from "../supabase";
import { UserImageInfo } from "../supabaseMssagesUserInfo";

// Explicitly type lang to match the keys of otpErrorMessages
type LangType = "ar" | "en" | "fr";

// const Tcreation_failed = profileErrorMessages["creation_failed"][lang];
// const Tsignup_failed = profileErrorMessages["signup_failed"][lang];
// const TsignIn_default = signInErrorMessages["default"][lang];
// const Tinvalid_credentials = signInErrorMessages["invalid_credentials"][lang];
// const Tuser_not_found = signInErrorMessages["user_not_found"][lang];
// const Temail_required = signInErrorMessages["email_required"][lang];
// const Tpassword_required = signInErrorMessages["password_required"][lang];
// const TsignIn_rate_limit = signInErrorMessages["rate_limit"][lang];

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

// تحسينات مقترحة لنظام OTP

// 1. تحسين دالة resendOtp مع معالجة أفضل للأخطاء
export const resendOtp = async (email: string, lang: LangType) => {
  try {
    const { data, error } = await supabase.auth.resend({
      type: "signup",
      email: email,
    });
    const Trate_limit = otpErrorMessages["rate_limit"][lang];

    if (error) {
      // معالجة أنواع مختلفة من الأخطاء
      if (error.message?.includes("rate limit")) {
        return {
          data: null,
          error: {
            message: Trate_limit,
            type: "rate_limit",
          },
        };
      }
      return { data: null, error };
    }

    return { data, error: null };
  } catch (error) {
    console.error("Resend OTP error:", error);
    return {
      data: null,
      error: {
        message: "حدث خطأ أثناء إعادة إرسال الكود",
        type: "network_error",
      },
    };
  }
};

// 2. تحسين verifyOtp مع معالجة أفضل للأخطاء
export const verifyOtp = async (
  email: string,
  token: string,
  lang: LangType
) => {
  const Texpired = otpErrorMessages["expired"][lang];
  const Tno_user_data = otpErrorMessages["no_user_data"][lang];
  const Trate_limit = otpErrorMessages["rate_limit"][lang];
  const Tinvalid = otpErrorMessages["invalid"][lang];

  try {
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: "signup",
    });

    if (error) {
      console.error("OTP verification error:", error);

      // معالجة أنواع مختلفة من أخطاء OTP
      let errorMessage = "فشل في التحقق من الكود";
      let errorType = "unknown";

      if (error.message?.includes("expired")) {
        errorMessage = Texpired;
        errorType = "expired";
      } else if (error.message?.includes("invalid")) {
        errorMessage = Tinvalid;
        errorType = "invalid";
      } else if (error.message?.includes("too many")) {
        errorMessage = Trate_limit;
        errorType = "rate_limit";
      }

      return {
        data: null,
        error: {
          message: errorMessage,
          type: errorType,
          originalError: error,
        },
      };
    }

    if (!data?.user) {
      return {
        data: null,
        error: {
          message: Tno_user_data,
          type: "no_user_data",
        },
      };
    }

    console.log("OTP verification successful:", data.user);
    return { data, error: null };
  } catch (error) {
    console.error("OTP verification exception:", error);
    return {
      data: null,
      error: {
        message: "حدث خطأ أثناء التحقق من الكود",
        type: "network_error",
      },
    };
  }
};

// 3. تحسين sendOtpToEmail مع فحص حالة المستخدم
export const sendOtpToEmail = async (email: string) => {
  try {
    // محاولة إرسال OTP لمستخدم جديد
    const { data, error } = await supabase.auth.signUp({
      email,
      password: Math.random().toString(36).slice(-12),
      options: {
        emailRedirectTo: undefined,
      },
    });

    if (error) {
      if (error.message?.includes("already registered")) {
        // إعادة إرسال OTP للمستخدم الموجود
        const { data: resendData, error: resendError } =
          await supabase.auth.resend({
            type: "signup",
            email: email,
          });

        if (resendError) {
          return {
            data: null,
            error: {
              message: "فشل في إعادة إرسال الكود",
              type: "resend_failed",
              originalError: resendError,
            },
          };
        }

        return {
          data: resendData,
          error: null,
          isResend: true,
        };
      }

      // أخطاء أخرى
      return {
        data: null,
        error: {
          message: "فشل في إرسال الكود",
          type: "send_failed",
          originalError: error,
        },
      };
    }

    return { data, error: null, isResend: false };
  } catch (error) {
    console.error("Send OTP error:", error);
    return {
      data: null,
      error: {
        message: "حدث خطأ أثناء إرسال الكود",
        type: "network_error",
      },
    };
  }
};

// 4. دالة مساعدة للتحقق من حالة المستخدم (تتطلب Admin API)
export const checkUserStatus = async (email: string) => {
  try {
    // البحث عن المستخدم في جدول users حسب البريد الإلكتروني
    const { data: user, error } = await supabase.rpc("get_user_by_email", {
      user_email: email,
    });

    if (error) {
      return {
        exists: false,
        confirmed: false,
        error,
      };
    }

    // Check if user array has any items
    const userExists = Array.isArray(user) && user.length > 0;
    const userObject = userExists ? user[0] : null;

    return {
      exists: userExists,
      confirmed: userExists && !!userObject?.verified,
      error: null,
    };
  } catch (error) {
    console.error("Error checking user status:", error);
    return {
      exists: false,
      confirmed: false,
      error,
    };
  }
};

// 5. تحسين createUserProfile مع معالجة أفضل للأخطاء
export const createUserProfile = async (
  user: any,
  userData: { name: string; phone: string },
  lang: LangType
): Promise<{ profile: UserProfile | null; error: any | null }> => {
  const Tphone_required = profileErrorMessages["phone_required"][lang];
  const Tname_required = profileErrorMessages["name_required"][lang];
  const Tuser_verification_failed =
    profileErrorMessages["user_verification_failed"][lang];
  const Tinvalid_user_data = profileErrorMessages["invalid_user_data"][lang];
  const Tmissing_data = profileErrorMessages["missing_data"][lang];
  const Tuser_exists = profileErrorMessages["user_exists"][lang];
  const Tinsert_error = profileErrorMessages["insert_error"][lang];

  if (!user || !user.id) {
    console.error("Invalid user object:", user);
    return {
      profile: null,
      error: {
        message: Tinvalid_user_data,
        type: "invalid_user_data",
      },
    };
  }

  try {
    // التحقق من وجود المستخدم
    const { data: existingUser, error: fetchError } = await supabase
      .from("users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (fetchError && fetchError.code !== "PGRST116") {
      console.error("Error checking existing user:", fetchError);
      return {
        profile: null,
        error: {
          message: Tuser_verification_failed,
          type: "fetch_error",
          originalError: fetchError,
        },
      };
    }

    if (existingUser) {
      console.log("User already exists in database");
      return await getUserProfile(user.id);
    }

    // إنشاء كلمة مرور مؤقتة وتشفيرها
    const tempPassword = Math.random().toString(36).slice(-12);
    const hashedPassword = await hashPassword(tempPassword);

    // التحقق من صحة البيانات المدخلة
    if (!userData.name || userData.name.trim().length === 0) {
      return {
        profile: null,
        error: {
          message: Tname_required,
          type: "validation_error",
        },
      };
    }

    if (!userData.phone || userData.phone.trim().length === 0) {
      return {
        profile: null,
        error: {
          message: Tphone_required,
          type: "validation_error",
        },
      };
    }

    console.log("Inserting new user into database:", {
      user_id: user.id,
      email: user.email,
      full_name: userData.name,
      phone: userData.phone,
    });

    // إدخال المستخدم الجديد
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
      console.error("Insert error:", insertError);

      let errorMessage = Tinsert_error;
      let errorType = "insert_error";

      if (insertError.code === "23505") {
        // Unique constraint violation
        errorMessage = Tuser_exists;
        errorType = "user_exists";
      } else if (insertError.code === "23502") {
        // Not null constraint violation
        errorMessage = Tmissing_data;
        errorType = "missing_data";
      }

      return {
        profile: null,
        error: {
          message: errorMessage,
          type: errorType,
          originalError: insertError,
        },
      };
    }

    console.log("User successfully inserted into database:", insertData);
    return { profile: insertData as UserProfile, error: null };
  } catch (error) {
    console.error("User profile creation failed:", error);
    return {
      profile: null,
      error: {
        message: Tinsert_error,
        type: "unexpected_error",
        originalError: typeof error === "string" ? { message: error } : error,
      },
    };
  }
};

// 6. دالة مساعدة لتنظيف عملية التسجيل الكاملة
export const completeOtpRegistration = async (
  email: string,
  token: string,
  userData: { name: string; phone: string },
  lang: LangType
) => {
  const Tdefault = otpErrorMessages["default"][lang];

  try {
    // التحقق من OTP
    const { data: otpData, error: otpError } = await verifyOtp(
      email,
      token,
      lang
    );

    if (otpError || !otpData?.user) {
      return {
        success: false,
        error: otpError || { message: Tdefault },
      };
    }

    // إنشاء الملف الشخصي
    const { profile, error: profileError } = await createUserProfile(
      otpData.user,
      userData,
      lang
    );

    if (profileError) {
      return {
        success: false,
        error: profileError,
      };
    }

    return {
      success: true,
      user: otpData.user,
      profile,
      error: null,
    };
  } catch (error) {
    console.error("Complete OTP registration error:", error);
    return {
      success: false,
      error: {
        message: "حدث خطأ أثناء إكمال التسجيل",
        type: "registration_error",
      },
    };
  }
};

// 7. إضافة نوع TypeScript للأخطاء
export interface OtpError {
  message: string;
  type:
    | "expired"
    | "invalid"
    | "rate_limit"
    | "network_error"
    | "validation_error"
    | "user_exists"
    | "unknown";
  originalError?: any;
}

// 8. دالة للتحقق من صحة البيانات
export const validateUserData = (userData: {
  name: string;
  phone: string;
  lang: LangType;
}): OtpError | null => {
  if (!userData.name || userData.name.trim().length === 0) {
    return {
      message: "الاسم مطلوب",
      type: "validation_error",
    };
  }

  if (userData.name.trim().length < 2) {
    return {
      message: "الاسم يجب أن يكون أطول من حرفين",
      type: "validation_error",
    };
  }

  if (!userData.phone || userData.phone.trim().length === 0) {
    return {
      message: "رقم الهاتف مطلوب",
      type: "validation_error",
    };
  }

  // التحقق من صحة رقم الهاتف (مثال بسيط)
  const phoneRegex = /^[+]?[\d\s\-\(\)]{8,}$/;
  if (!phoneRegex.test(userData.phone.trim())) {
    return {
      message: "رقم الهاتف غير صحيح",
      type: "validation_error",
    };
  }

  return null;
};

export const insertUserAfterOtpVerification = async (
  user: any,
  form: any,
  lang: LangType
) => {
  return createUserProfile(user, { name: form.name, phone: form.phone }, lang);
};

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

  let errorType = "default";

  if (error?.message?.includes("Invalid login credentials")) {
    errorType = "invalid_credentials";
  } else if (error?.message?.includes("rate limit")) {
    errorType = "rate_limit";
  } else if (error?.message?.includes("User not found")) {
    errorType = "user_not_found";
  }

  return { data, error, errorType: errorType };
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

export const updateUserProfile = async (
  userId: string,
  updates: Partial<{
    full_name: string;
    city: string;
    bio: string;
    profile_image: string;
    gender: "male" | "female";
    birth_day: string; // "YYYY-MM-DD"
  }>
) => {
  const { data, error } = await supabase
    .from("users")
    .update(updates)
    .eq("user_id", userId)
    .select("*")
    .single();

  return { profile: data, error };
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

// في ملف auth.ts أو ملف مشابه
export const sendOtpToReset = async (email: string) => {
  try {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email);

    if (error) {
      return {
        success: false,
        message: "فشل في إرسال كود إعادة التعيين",
        error,
      };
    }

    return {
      success: true,
      message: "تم إرسال كود إعادة تعيين كلمة المرور إلى بريدك.",
    };
  } catch (error) {
    return {
      success: false,
      message: "حدث خطأ أثناء إرسال الكود",
      error,
    };
  }
};

export const verifyResetOtp = async (email: string, token: string) => {
  try {
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: "recovery", // مهم: النوع recovery وليس signup
    });

    if (error || !data?.user) {
      return {
        success: false,
        message: "رمز التحقق غير صحيح أو منتهي",
        error,
      };
    }

    return {
      success: true,
      user: data.user,
    };
  } catch (error) {
    return {
      success: false,
      message: "حدث خطأ أثناء التحقق من الرمز",
      error,
    };
  }
};

export const resetPasswordAfterOtp = async (newPassword: string) => {
  try {
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      return {
        success: false,
        message: "فشل تحديث كلمة المرور",
        error,
      };
    }

    return {
      success: true,
      message: "تم تحديث كلمة المرور بنجاح",
    };
  } catch (error) {
    return {
      success: false,
      message: "حدث خطأ أثناء تحديث كلمة المرور",
      error,
    };
  }
};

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

// لتحديث بيانات المستخدم
export const updateUserInfo = async (
  userId: string,
  data: {
    full_name?: string;
    city?: string;
    gender?: "male" | "female";
    birth_day?: string; // مثال: "1998-12-25"
    bio?: string;
    profile_image?: string;
  }
) => {
  const { error } = await supabase
    .from("users")
    .update(data)
    .eq("user_id", userId);

  if (error) {
    console.error("Failed to update user:", error);
    throw error;
  }

  return { success: true };
};
