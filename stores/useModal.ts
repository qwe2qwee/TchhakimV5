import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

// Types
export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PendingUserData {
  email: string;
  name: string;
  phone?: string;
}

export interface AuthResult {
  success: boolean;
  error?: string;
  needsVerification?: boolean;
  user?: User;
}

export interface OtpVerificationResult {
  success: boolean;
  error?: string;
  user?: User;
}

export type Language = "en" | "ar";

// Auth Store Interface - فقط الوظائف المطلوبة
interface AuthStore {
  // State
  user: User | null;
  isAuthenticated: boolean;
  authError: string | null;
  pendingUserData: PendingUserData | null;
  lang: Language;

  // Actions - نفس الوظائف الي في الكود
  signUp: (
    email: string,
    password: string,
    userData: { name: string; phone?: string }
  ) => Promise<AuthResult>;
  verifyEmailOtp: (
    email: string,
    code: string,
    userData?: { name: string; phone?: string }
  ) => Promise<OtpVerificationResult>;
  sendVerificationOtp: (email: string) => Promise<void>;
  setAuthError: (error: string | null) => void;
  setPendingUserData: (data: PendingUserData | null) => void;
}

// Mock API functions (استبدلها بـ API الحقيقي)
const authAPI = {
  signUp: async (
    email: string,
    password: string,
    userData: { name: string; phone?: string }
  ): Promise<AuthResult> => {
    try {
      // محاكاة استدعاء API
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // فحص إذا كان الإيميل موجود
      if (email === "test@example.com") {
        return {
          success: false,
          error: "Email already exists",
        };
      }

      // تسجيل ناجح يحتاج تأكيد
      return {
        success: true,
        needsVerification: true,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Sign up failed",
      };
    }
  },

  sendOtp: async (email: string): Promise<void> => {
    // محاكاة إرسال OTP
    await new Promise((resolve) => setTimeout(resolve, 1000));
    console.log(`OTP sent to ${email}`);
  },

  verifyOtp: async (
    email: string,
    code: string,
    userData?: { name: string; phone?: string }
  ): Promise<OtpVerificationResult> => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // فحص الكود
      if (code !== "123456") {
        return {
          success: false,
          error: "Invalid verification code",
        };
      }

      // إنشاء بيانات المستخدم بعد التأكيد
      const user: User = {
        id: Math.random().toString(36).substr(2, 9),
        email,
        name: userData?.name || "User",
        phone: userData?.phone,
        emailVerified: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      return {
        success: true,
        user,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Verification failed",
      };
    }
  },
};

// إنشاء Store
export const useAuthStoreStatuss = create<AuthStore>()(
  persist(
    (set, get) => ({
      // Initial State
      user: null,
      isAuthenticated: false,
      authError: null,
      pendingUserData: null,
      lang: "en",

      // signUp - تسجيل المستخدم
      signUp: async (
        email: string,
        password: string,
        userData: { name: string; phone?: string }
      ) => {
        // مسح الأخطاء السابقة
        set({ authError: null });

        try {
          const result = await authAPI.signUp(email, password, userData);

          if (result.success) {
            if (result.needsVerification) {
              // حفظ بيانات المستخدم المؤقتة للتأكيد
              set({
                pendingUserData: {
                  email,
                  name: userData.name,
                  phone: userData.phone,
                },
              });
            } else if (result.user) {
              // تسجيل دخول مباشر بدون تأكيد
              set({
                user: result.user,
                isAuthenticated: true,
                pendingUserData: null,
              });
            }
          } else {
            // حفظ خطأ التسجيل
            set({
              authError: result.error || "Sign up failed",
            });
          }

          return result;
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Sign up failed";
          set({
            authError: errorMessage,
          });

          return {
            success: false,
            error: errorMessage,
          };
        }
      },

      // verifyEmailOtp - تأكيد الإيميل بالكود
      verifyEmailOtp: async (
        email: string,
        code: string,
        userData?: { name: string; phone?: string }
      ) => {
        // مسح الأخطاء السابقة
        set({ authError: null });

        try {
          const result = await authAPI.verifyOtp(email, code, userData);

          if (result.success && result.user) {
            // تسجيل الدخول بعد التأكيد
            set({
              user: result.user,
              isAuthenticated: true,
              pendingUserData: null,
              authError: null,
            });
          } else {
            // حفظ خطأ التأكيد
            set({
              authError: result.error || "Verification failed",
            });
          }

          return result;
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Verification failed";
          set({
            authError: errorMessage,
          });

          return {
            success: false,
            error: errorMessage,
          };
        }
      },

      // sendVerificationOtp - إرسال كود التأكيد
      sendVerificationOtp: async (email: string) => {
        try {
          await authAPI.sendOtp(email);
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Failed to send OTP";
          set({ authError: errorMessage });
          throw error;
        }
      },

      // setAuthError - تعيين خطأ المصادقة
      setAuthError: (error: string | null) => {
        set({ authError: error });
      },

      // setPendingUserData - تعيين بيانات المستخدم المؤقتة
      setPendingUserData: (data: PendingUserData | null) => {
        set({ pendingUserData: data });
      },
    }),
    {
      name: "auth-store",
      storage: createJSONStorage(() => AsyncStorage),
      // حفظ البيانات المهمة فقط
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        lang: state.lang,
      }),
    }
  )
);

// Hook للحصول على حالة المصادقة
export const useAuthStatus = () => {
  const { user, isAuthenticated, authError, pendingUserData } =
    useAuthStoreStatuss();

  return {
    isLoggedIn: isAuthenticated && !!user,
    hasError: !!authError,
    needsVerification: !!pendingUserData && !isAuthenticated,
    currentUser: user,
    error: authError,
    pendingEmail: pendingUserData?.email,
  };
};
