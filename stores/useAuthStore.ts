import {
  profileErrorMessages,
  signInErrorMessages,
} from "@/constants/langs/AuthLang";
import { cleanupLastSeenTracking } from "@/lib/lastSeenTracker";
import { Language } from "@/types";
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
  profile?: UserProfile; // Full user profile from database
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
    userData: { name: string; phone: string }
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
    email: string
  ) => Promise<{ success: boolean; error?: string }>;
  signInAsGuest: () => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<{ success: boolean; error?: string }>;

  // Profile management
  updateProfile: (
    updates: Partial<UserProfile>
  ) => Promise<{ success: boolean; error?: string }>;
  refreshUserProfile: () => Promise<{ success: boolean; error?: string }>;

  // Initialization
  initializeAuth: () => Promise<void>;

  refreshAuth: () => Promise<void>;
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
      lang: "en",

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

      signUp: async (email, password, userData) => {
        set({ authError: null });

        try {
          const {
            exists,
            confirmed,
            error: checkError,
          } = await checkUserStatus(email);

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
            const resendResult = await sendOtpToEmail(email);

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
          const { data, error, errorType } = await signInWithEmail(
            email,
            password
          );

          if (error || !data?.user) {
            const message =
              signInErrorMessages[
                (errorType as keyof typeof signInErrorMessages) || "default"
              ][lang] || signInErrorMessages["default"][lang];

            set({
              authError: message,
              isLoading: false,
            });
            return { success: false, error: message };
          }

          const { profile, error: profileError } = await getUserProfile(
            data.user.id
          );

          if (profileError || !profile) {
            await supabaseSignOut();

            const profileMsg =
              profileErrorMessages["invalid_user_data"]?.[lang] ||
              profileErrorMessages["insert_error"]?.[lang];

            set({
              authError: profileMsg,
              isLoading: false,
            });
            return { success: false, error: profileMsg };
          }

          const user: User = {
            id: data.user.id,
            name: profile.full_name,
            email: profile.email,
            phone: profile.phone,
            isGuest: false,
            profile,
          };

          set({
            user,
            isLoading: false,
            authError: null,
          });

          return { success: true };
        } catch (error) {
          const fallback = signInErrorMessages["default"][lang];
          const errorMessage =
            error instanceof Error ? error.message : fallback;

          set({
            authError: errorMessage,
            isLoading: false,
          });

          return { success: false, error: errorMessage };
        }
      },

      verifyEmailOtp: async (email, otp, userData, lang: Language = "en") => {
        set({ isLoading: true, authError: null });

        try {
          const { data, error } = await verifyOtp(email, otp, lang);

          if (error || !data?.user) {
            const errorMessage =
              typeof error === "object" && error && "message" in error
                ? (error as { message: string }).message
                : "Verification failed";
            set({
              authError: errorMessage,
              isLoading: false,
            });
            return { success: false, error: errorMessage };
          }

          // Create user profile if userData is provided
          if (userData) {
            const profileResult = await createUserProfile(
              data.user,
              userData,
              lang
            );
            if (profileResult.error) {
              console.error("Profile creation failed:", profileResult.error);
              // Continue with authentication even if profile creation fails
            }
          }

          // Get the created profile
          const { profile, error: profileError } = await getUserProfile(
            data.user.id
          );

          if (profileError || !profile) {
            set({
              authError: "Failed to load user profile",
              isLoading: false,
            });
            return { success: false, error: "Failed to load user profile" };
          }

          const user: User = {
            id: data.user.id,
            name: profile.full_name,
            email: profile.email,
            phone: profile.phone,
            isGuest: false,
            profile,
          };

          set({
            user,
            isLoading: false,
            authError: null,
          });

          return { success: true };
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Verification failed";
          set({
            authError: errorMessage,
            isLoading: false,
          });
          return { success: false, error: errorMessage };
        }
      },

      sendVerificationOtp: async (email) => {
        set({ isLoading: true, authError: null });

        try {
          const { data, error } = await sendOtpToEmail(email);

          if (error) {
            const errorMessage =
              typeof error === "object" && error && "message" in error
                ? (error as { message: string }).message
                : "Failed to send verification code";
            set({
              authError: errorMessage,
              isLoading: false,
            });
            return { success: false, error: errorMessage };
          }

          set({ isLoading: false });
          return { success: true };
        } catch (error) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : "Failed to send verification code";
          set({
            authError: errorMessage,
            isLoading: false,
          });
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

      signOut: async () => {
        set({ isLoading: true, authError: null });

        try {
          const currentUser = get().user;

          await cleanupLastSeenTracking();

          // If it's a regular user (not guest), sign out from Supabase
          if (currentUser && !currentUser.isGuest) {
            const { error } = await supabaseSignOut();
            if (error) {
              console.error("Supabase sign out error:", error);
              // Continue with local signout even if Supabase signout fails
            }
          }

          // Clear local auth state
          set({
            user: null,
            isLoading: false,
            authError: null,
          });

          return { success: true };
        } catch (error) {
          console.error("Sign out error:", error);
          const errorMessage =
            error instanceof Error ? error.message : "Sign out failed";

          // Still clear local state even if there's an error
          set({
            user: null,
            isLoading: false,
            authError: errorMessage,
          });

          return { success: false, error: errorMessage };
        }
      },

      updateProfile: async (updates) => {
        const currentUser = get().user;
        if (!currentUser || currentUser.isGuest) {
          return { success: false, error: "No authenticated user" };
        }

        set({ isLoading: true, authError: null });

        try {
          const { profile, error } = await updateUserProfile(
            currentUser.id,
            updates
          );

          if (error || !profile) {
            const errorMessage = error?.message || "Failed to update profile";
            set({
              authError: errorMessage,
              isLoading: false,
            });
            return { success: false, error: errorMessage };
          }

          // Update local user state
          const updatedUser: User = {
            ...currentUser,
            name: profile.full_name,
            email: profile.email,
            phone: profile.phone,
            profile,
          };

          set({
            user: updatedUser,
            isLoading: false,
            authError: null,
          });

          return { success: true };
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Failed to update profile";
          set({
            authError: errorMessage,
            isLoading: false,
          });
          return { success: false, error: errorMessage };
        }
      },

      refreshUserProfile: async () => {
        const currentUser = get().user;
        if (!currentUser || currentUser.isGuest) {
          return { success: false, error: "No authenticated user" };
        }

        try {
          const { profile, error } = await getUserProfile(currentUser.id);

          if (error || !profile) {
            return {
              success: false,
              error: error?.message || "Failed to refresh profile",
            };
          }

          // Update local user state
          const updatedUser: User = {
            ...currentUser,
            name: profile.full_name,
            email: profile.email,
            phone: profile.phone,
            profile,
          };

          set({ user: updatedUser });
          return { success: true };
        } catch (error) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : "Failed to refresh profile";
          return { success: false, error: errorMessage };
        }
      },

      refreshAuth: async () => {
        set({ isLoading: true });

        try {
          const currentUser = get().user;

          // If user is a guest, just verify guest status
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
              // Guest session expired
              set({ user: null, isLoading: false });
            }
            return;
          }

          // If user is regular user, check Supabase auth and refresh profile
          if (currentUser && !currentUser.isGuest) {
            const { user: supabaseUser, error } = await getCurrentUser();

            if (error || !supabaseUser) {
              // Auth session expired or invalid
              console.log("Auth session expired, clearing user");
              set({ user: null, isLoading: false });
            } else {
              // Refresh user profile from database
              const { profile, error: profileError } = await getUserProfile(
                supabaseUser.id
              );

              if (profileError || !profile) {
                console.log("User profile not found, clearing user");
                set({ user: null, isLoading: false });
              } else {
                // Update user data with fresh profile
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
          console.error("Auth refresh error:", error);
          set({
            isLoading: false,
            authError:
              error instanceof Error ? error.message : "Auth refresh failed",
          });
        }
      },

      initializeAuth: async () => {
        if (get().isInitialized) {
          return; // Already initialized
        }

        set({ isAppFirstLoad: true });

        try {
          // First check if we have a persisted user
          const currentUser = get().user;

          if (currentUser) {
            // We have a persisted user, refresh their auth status
            await get().refreshAuth();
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
                isAppFirstLoad: false,
              });
            } else {
              // No user at all
              set({ user: null, isAppFirstLoad: false });
            }
          }
        } catch (error) {
          console.error("Auth initialization error:", error);
          set({
            user: null,
            isAppFirstLoad: false,
            authError:
              error instanceof Error
                ? error.message
                : "Auth initialization failed",
          });
        } finally {
          set({ isInitialized: true, isAppFirstLoad: false }); // <--- updated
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
