import {
  otpErrorMessages,
  profileErrorMessages,
  signInErrorMessages,
} from "@/constants/langs/AuthLang";
import { cleanupLastSeenTracking } from "@/lib/lastSeenTracker";
import { ChatService } from "@/lib/services/chat-list-service";
import { Language } from "@/types";
import { language } from "@/types/category";
import { UserProfile } from "@/types/product";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  checkExistingGuest,
  registerGuest,
  type GuestUser,
} from "../lib/guestTracking";
import {
  checkUserStatus,
  createUserProfile,
  getCurrentUser,
  getUserProfile,
  sendOtpToEmail,
  signInWithEmail,
  signUpWithEmail,
  signOut as supabaseSignOut,
  updateUserProfile,
  verifyOtp,
} from "../lib/supabaseAPIS/Auth";

interface User {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  isGuest: boolean;
  guestData?: GuestUser;
  profile?: UserProfile; // كامل بيانات البروفايل
  followers_count?: number; // عدد المتابعين
  following_count?: number; // عدد المتابعين الذين يتابعهم المستخدم
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isInitialized: boolean;
  isAppFirstLoad: boolean; // <--- NEW
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  authError: string | null;

  // Actions
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setAuthError: (error: string | null) => void;

  // Authentication methods
  signUp: (
    email: string,
    password: string,
    userData: { name: string; phone: string },
    lang: language
  ) => Promise<{
    success: boolean;
    error?: string;
    needsVerification?: boolean;
  }>;
  signIn: (
    email: string,
    password: string,
    lang: "ar" | "en" | "fr"
  ) => Promise<{ success: boolean; error?: string }>;
  verifyEmailOtp: (
    email: string,
    otp: string,
    userData?: { name: string; phone: string },
    lang?: "ar" | "en" | "fr"
  ) => Promise<{ success: boolean; error?: string }>;
  sendVerificationOtp: (
    email: string,
    lang: "ar" | "en" | "fr"
  ) => Promise<{ success: boolean; error?: string }>;
  signInAsGuest: () => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<{ success: boolean; error?: string }>;

  // Profile management
  updateProfile: (
    updates: Partial<UserProfile>,
    lang: language
  ) => Promise<{ success: boolean; error?: string }>;
  refreshUserProfile: (
    lang: "ar" | "en" | "fr"
  ) => Promise<{ success: boolean; error?: string }>;

  // Initialization
  initializeAuth: (lang: "ar" | "en" | "fr") => Promise<void>;

  refreshAuth: (lang: "ar" | "en" | "fr") => Promise<void>;
  clearAuthState: () => void;

  // Language
  lang: "ar" | "en" | "fr";
  setLang: (lang: "ar" | "en" | "fr") => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isLoading: true,
      isInitialized: false,
      isAppFirstLoad: false, // <--- NEW
      authError: null,
      sidebarOpen: false,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      lang: "ar",

      setLang: (lang) => set({ lang }),

      setUser: (user) => {
        set({
          user,
          authError: null,
          isLoading: false,
        });
      },

      setLoading: (loading) => set({ isLoading: loading }),

      setAuthError: (error) => set({ authError: error }),

      clearAuthState: () => {
        set({
          user: null,
          authError: null,
          isLoading: false,
        });
      },

      signUp: async (email, password, userData, lang) => {
        set({ authError: null });

        try {
          const {
            exists,
            confirmed,
            error: checkError,
          } = await checkUserStatus(email, lang);

          if (checkError) {
            set({ authError: "Failed to check user status", isLoading: false });
            return { success: false, error: "Failed to check user status" };
          }

          // ✅ حالة: المستخدم موجود ومفعل
          if (exists) {
            set({
              authError: "Email already registered and verified",
              isLoading: false,
            });
            return {
              success: false,
              error: "Email already registered and verified",
            };
          }

          // ✅ حالة: المستخدم موجود لكن لم يتم التحقق
          if (exists && !confirmed) {
            const resendResult = await sendOtpToEmail(email, lang);

            if (resendResult.error) {
              set({
                authError:
                  typeof resendResult.error === "object" &&
                  "message" in resendResult.error
                    ? (resendResult.error as { message: string }).message
                    : "Failed to resend verification code",
                isLoading: false,
              });
              return {
                success: false,
                error: "Failed to resend verification code",
              };
            }

            set({ isLoading: false });
            return { success: true, needsVerification: true };
          }

          // ✅ حالة: المستخدم غير موجود — نسوي signUp
          const { data, error } = await signUpWithEmail(email, password);

          if (error) {
            set({
              authError: error.message || "Sign up failed",
              isLoading: false,
            });
            return { success: false, error: error.message };
          }

          set({ isLoading: false });
          return { success: true, needsVerification: true };
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Sign up failed";
          set({ authError: errorMessage, isLoading: false });
          return { success: false, error: errorMessage };
        }
      },

      signIn: async (email, password, lang) => {
        set({ isLoading: true, authError: null });

        try {
          const { success, data, error } = await signInWithEmail(
            email,
            password,
            lang
          );

          if (!success || !data?.user) {
            const message =
              signInErrorMessages[
                (error?.type as keyof typeof signInErrorMessages) || "default"
              ]?.[lang] || signInErrorMessages["default"][lang];

            set({ authError: message, isLoading: false });
            return { success: false, error: message };
          }

          const { data: profile, error: profileError } = await getUserProfile(
            data.user.id,
            lang
          );

          if (profileError || !profile) {
            await supabaseSignOut();

            const profileMsg =
              profileErrorMessages["invalid_user_data"]?.[lang] ||
              profileErrorMessages["insert_error"]?.[lang];

            set({ authError: profileMsg, isLoading: false });
            return { success: false, error: profileMsg };
          }

          const user: User = {
            id: data.user.id,
            name: profile.full_name,
            email: profile.email,
            phone: profile.phone,
            isGuest: false,
            profile,
            followers_count: profile.followers_count ?? 0,
            following_count: profile.following_count ?? 0,
          };

          set({ user, isLoading: false, authError: null });
          return { success: true };
        } catch (error) {
          const fallback = signInErrorMessages["default"][lang];
          const errorMessage =
            error instanceof Error ? error.message : fallback;

          set({ authError: errorMessage, isLoading: false });
          return { success: false, error: errorMessage };
        }
      },
      verifyEmailOtp: async (email, otp, userData, lang: Language = "en") => {
        set({ isLoading: true, authError: null });

        try {
          const { data, error } = await verifyOtp(email, otp, lang);

          if (error || !data?.user) {
            const errorMessage =
              (error?.message as string) ||
              otpErrorMessages["default"][lang] ||
              "Verification failed";

            set({ authError: errorMessage, isLoading: false });
            return { success: false, error: errorMessage };
          }

          // Optional: Create user profile if userData is provided
          if (userData) {
            const { success: created, error: profileCreateError } =
              await createUserProfile(data.user, userData, lang);

            if (!created && profileCreateError) {
              console.warn(
                "Profile creation failed:",
                profileCreateError.message
              );
              // Optional: return here if creation is critical
            }
          }

          // Get user profile
          const { data: profile, error: profileError } = await getUserProfile(
            data.user.id,
            lang
          );

          if (profileError || !profile) {
            const fallback =
              profileErrorMessages["fetch_error"]?.[lang] ||
              profileErrorMessages["insert_error"]?.[lang] ||
              "Failed to load user profile";

            set({ authError: fallback, isLoading: false });
            return { success: false, error: fallback };
          }

          const user: User = {
            id: data.user.id,
            name: profile.full_name,
            email: profile.email,
            phone: profile.phone,
            isGuest: false,
            profile,
            followers_count: profile.followers_count ?? 0,
            following_count: profile.following_count ?? 0,
          };

          set({ user, isLoading: false, authError: null });
          return { success: true };
        } catch (error) {
          const fallback =
            otpErrorMessages["default"]?.[lang] || "Verification failed";
          const errorMessage =
            error instanceof Error ? error.message : fallback;

          set({ authError: errorMessage, isLoading: false });
          return { success: false, error: errorMessage };
        }
      },

      sendVerificationOtp: async (email, lang) => {
        set({ isLoading: true, authError: null });

        try {
          const { data, error } = await sendOtpToEmail(email, lang);

          if (error) {
            const errorMessage =
              error?.message ||
              otpErrorMessages["send_failed"][lang] ||
              "Failed to send verification code";

            set({ authError: errorMessage, isLoading: false });
            return { success: false, error: errorMessage };
          }

          set({ isLoading: false });
          return { success: true };
        } catch (error) {
          const fallback =
            otpErrorMessages["network_error"]?.[lang] || "Network error";
          const errorMessage =
            error instanceof Error ? error.message : fallback;

          set({ authError: errorMessage, isLoading: false });
          return { success: false, error: errorMessage };
        }
      },

      signInAsGuest: async () => {
        set({ isLoading: true, authError: null });

        try {
          const guestData = await registerGuest();
          if (guestData) {
            const guestUser: User = {
              id: guestData.guest_id,
              name: "Guest User",
              isGuest: true,
              guestData,
            };

            set({
              user: guestUser,
              isLoading: false,
              authError: null,
            });

            return { success: true };
          } else {
            const error = "Failed to create guest session";
            set({
              authError: error,
              isLoading: false,
              user: null,
            });
            return { success: false, error };
          }
        } catch (error) {
          console.error("Guest sign in error:", error);
          const errorMessage =
            error instanceof Error
              ? error.message
              : "Failed to create guest session";
          set({
            authError: errorMessage,
            isLoading: false,
            user: null,
          });
          return { success: false, error: errorMessage };
        }
      },

      // ✅ FIXED: Complete signOut function
      signOut: async () => {
        set({ isLoading: true, authError: null });

        try {
          const currentUser = get().user;
          ChatService.stopCacheReconciliation();
          await cleanupLastSeenTracking();

          if (currentUser && !currentUser.isGuest) {
            const { error } = await supabaseSignOut();
            if (error) console.error("Supabase sign out error:", error);
          }

          // ✅ FIXED: Don't reset isInitialized or set isAppFirstLoad
          set({
            user: null,
            isLoading: false,
            authError: null,
            // Keep isInitialized: true (don't change it)
            // Don't set isAppFirstLoad: true (this was the problem)
          });

          return { success: true };
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Sign out failed";

          set({
            user: null,
            isLoading: false,
            authError: errorMessage,
            // Keep isInitialized: true (don't change it)
            // Don't set isAppFirstLoad: true (this was the problem)
          });

          return { success: false, error: errorMessage };
        }
      },

      initializeAuth: async (lang) => {
        if (get().isInitialized) {
          return; // Already initialized
        }

        set({ isLoading: true, isAppFirstLoad: true });

        try {
          // First check if we have a persisted user
          const currentUser = get().user;

          if (currentUser) {
            // We have a persisted user, refresh their auth status
            await get().refreshAuth(lang);
          } else {
            // No persisted user, check for existing guest
            const existingGuest = await checkExistingGuest();
            if (existingGuest) {
              set({
                user: {
                  id: existingGuest.guest_id,
                  name: "Guest User",
                  isGuest: true,
                  guestData: existingGuest,
                },
                isLoading: false,
              });
            } else {
              // No user at all
              set({ user: null, isLoading: false });
            }
          }
        } catch (error) {
          console.error("Auth initialization error:", error);
          set({
            user: null,
            isLoading: false,
            authError:
              error instanceof Error
                ? error.message
                : "Auth initialization failed",
          });
        } finally {
          // ✅ CRITICAL: Always set these to false after initialization
          set({
            isInitialized: true,
            isAppFirstLoad: false,
            isLoading: false,
          });
        }
      },

      updateProfile: async (updates, lang) => {
        const currentUser = get().user;
        if (!currentUser || currentUser.isGuest) {
          return {
            success: false,
            error:
              profileErrorMessages["invalid_user_data"]?.[lang] ||
              "No authenticated user",
          };
        }

        set({ isLoading: true, authError: null });

        try {
          const { data: profile, error } = await updateUserProfile(
            currentUser.id,
            updates,
            lang
          );

          if (error || !profile) {
            const errorMessage =
              error?.message ||
              profileErrorMessages["update_failed"]?.[lang] ||
              "Failed to update profile";

            set({ authError: errorMessage, isLoading: false });
            return { success: false, error: errorMessage };
          }

          const updatedUser: User = {
            ...currentUser,
            name: profile.full_name,
            email: profile.email,
            phone: profile.phone,
            profile,
            followers_count: profile.followers_count ?? 0,
            following_count: profile.following_count ?? 0,
          };

          set({
            user: updatedUser,
            isLoading: false,
            authError: null,
          });

          return { success: true };
        } catch (error) {
          const fallback =
            profileErrorMessages["update_failed"]?.[lang] ||
            "Failed to update profile";
          const errorMessage =
            error instanceof Error ? error.message : fallback;

          set({ authError: errorMessage, isLoading: false });
          return { success: false, error: errorMessage };
        }
      },

      refreshUserProfile: async (lang) => {
        const currentUser = get().user;
        if (!currentUser || currentUser.isGuest) {
          return {
            success: false,
            error:
              profileErrorMessages["invalid_user_data"]?.[lang] ||
              "No authenticated user",
          };
        }

        try {
          const { data: profile, error } = await getUserProfile(
            currentUser.id,
            lang
          );

          if (error || !profile) {
            return {
              success: false,
              error:
                error?.message ||
                profileErrorMessages["fetch_error"]?.[lang] ||
                "Failed to refresh profile",
            };
          }

          const updatedUser: User = {
            ...currentUser,
            name: profile.full_name,
            email: profile.email,
            phone: profile.phone,
            profile,
            followers_count: profile.followers_count ?? 0,
            following_count: profile.following_count ?? 0,
          };

          set({ user: updatedUser });
          return { success: true };
        } catch (error) {
          const fallback =
            profileErrorMessages["fetch_error"]?.[lang] ||
            "Failed to refresh profile";
          const errorMessage =
            error instanceof Error ? error.message : fallback;

          return { success: false, error: errorMessage };
        }
      },

      refreshAuth: async (lang) => {
        set({ isLoading: true });

        try {
          const currentUser = get().user;

          if (currentUser?.isGuest) {
            const existingGuest = await checkExistingGuest();
            if (existingGuest) {
              set({
                user: {
                  ...currentUser,
                  guestData: existingGuest,
                },
                isLoading: false,
              });
            } else {
              set({ user: null, isLoading: false });
            }
            return;
          }

          if (currentUser && !currentUser.isGuest) {
            const { data: supabaseUser, error: authError } =
              await getCurrentUser(lang);

            if (authError || !supabaseUser) {
              console.log("Auth session expired, clearing user");
              set({ user: null, isLoading: false });
            } else {
              const { data: profile, error: profileError } =
                await getUserProfile(supabaseUser.id, lang);

              if (profileError || !profile) {
                console.log("User profile not found, clearing user");
                set({ user: null, isLoading: false });
              } else {
                set({
                  user: {
                    id: supabaseUser.id,
                    name: profile.full_name,
                    email: profile.email,
                    phone: profile.phone,
                    isGuest: false,
                    profile,
                  },
                  isLoading: false,
                });
              }
            }
          } else {
            set({ isLoading: false });
          }
        } catch (error) {
          const fallback =
            profileErrorMessages["fetch_error"]?.[lang] ||
            "Auth refresh failed";

          set({
            isLoading: false,
            authError: error instanceof Error ? error.message : fallback,
          });
        }
      },
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist user and lang, not loading states or errors
      partialize: (state) => ({
        user: state.user,
        lang: state.lang,
      }),
    }
  )
);
