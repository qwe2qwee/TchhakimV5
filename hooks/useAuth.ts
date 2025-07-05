// hooks/useAuth.ts
import { useAuthStore } from "@/stores/useAuthStore";
import { useCallback, useEffect, useMemo } from "react";
import { AppState, type AppStateStatus } from "react-native";
import { useShallow } from "zustand/react/shallow";

// 🔥 Hook للبيانات الأساسية مع React Native optimizations
export const useAuthData = () => {
  return useAuthStore(
    useShallow((state) => ({
      user: state.user,
      isLoading: state.isLoading,
      isInitialized: state.isInitialized,
      isAppFirstLoad: state.isAppFirstLoad,
      authError: state.authError,
      lang: state.lang,
      initializeAuth: state.initializeAuth, // ⬅️ أضف هذا
    }))
  );
};

// 🔥 Hook للـ Actions مع React Native considerations
export const useAuthActions = () => {
  return useAuthStore(
    useShallow((state) => ({
      signIn: state.signIn,
      signUp: state.signUp,
      signOut: state.signOut,
      verifyEmailOtp: state.verifyEmailOtp,
      sendVerificationOtp: state.sendVerificationOtp,
      signInAsGuest: state.signInAsGuest,
      updateProfile: state.updateProfile,
      refreshUserProfile: state.refreshUserProfile,
      setAuthError: state.setAuthError,

      setLang: state.setLang,
      initializeAuth: state.initializeAuth,
      refreshAuth: state.refreshAuth,
      clearAuthState: state.clearAuthState,
    }))
  );
};

// 🔥 Hook للـ UI State (خاص بـ React Native)
export const useAuthUI = () => {
  return useAuthStore(
    useShallow((state) => ({
      sidebarOpen: state.sidebarOpen,
      setSidebarOpen: state.setSidebarOpen,
    }))
  );
};

// 🔥 Computed Values مع React Native optimizations
export const useAuthComputed = () => {
  const { user } = useAuthData();

  return useMemo(
    () => ({
      isAuthenticated: !!user && !user.isGuest,
      isGuest: user?.isGuest || false,
      userDisplayName: user?.profile?.full_name || user?.name || "Guest",
      hasProfile: !!user?.profile,
      userInitials: user?.name
        ? user.name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
        : "G",
      isProfileComplete: !!(user?.profile?.full_name && user?.profile?.email),
    }),
    [user]
  );
};

// 🔥 Hook شامل للـ React Native
export const useAuth = () => {
  const data = useAuthData();
  const actions = useAuthActions();
  const computed = useAuthComputed();

  return {
    ...data,
    ...actions,
    ...computed,
  };
};

// 🔥 Hook للـ App State Management (مهم للـ React Native)
export const useAuthAppState = () => {
  const { refreshAuth, lang, isAuthenticated, isInitialized } = useAuth();

  useEffect(() => {
    let currentState: AppStateStatus = AppState.currentState;

    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (
        nextAppState === "active" &&
        currentState.match(/inactive|background/) &&
        isAuthenticated &&
        isInitialized
      ) {
        refreshAuth(lang);
      }

      currentState = nextAppState;
    };

    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange
    );

    return () => subscription.remove();
  }, [refreshAuth, lang, isAuthenticated, isInitialized]);
};

// 🔥 Hooks محددة للمكونات (محسنة للـ React Native)
export const useAuthUser = () => {
  return useAuthStore((state) => state.user);
};

export const useIsAuthenticated = () => {
  return useAuthStore((state) => !!state.user && !state.user.isGuest);
};

export const useIsGuest = () => {
  return useAuthStore((state) => state.user?.isGuest || false);
};

export const useAuthLoading = () => {
  return useAuthStore((state) => state.isLoading);
};

export const useAuthError = () => {
  return useAuthStore((state) => state.authError);
};

export const useAuthLang = () => {
  return useAuthStore((state) => state.lang);
};

// 🔥 Hook للـ Auth Actions مع proper error handling
export const useAuthSignIn = () => {
  const { signIn } = useAuthActions();
  const { lang } = useAuthData();

  return useCallback(
    async (email: string, password: string) => {
      try {
        const result = await signIn(email, password, lang);
        return result;
      } catch (error) {
        console.error("SignIn error:", error);
        return { success: false, error: "Network error" };
      }
    },
    [signIn, lang]
  );
};

export const useAuthSignUp = () => {
  const { signUp } = useAuthActions();
  const { lang } = useAuthData();

  return useCallback(
    async (
      email: string,
      password: string,
      userData: { name: string; phone: string }
    ) => {
      try {
        const result = await signUp(email, password, userData, lang);
        return result;
      } catch (error) {
        console.error("SignUp error:", error);
        return { success: false, error: "Network error" };
      }
    },
    [signUp, lang]
  );
};

// 🔥 Hook للـ Auth Initialization (مهم للـ React Native)
export const useAuthInitialization = () => {
  const { initializeAuth, isInitialized } = useAuth();
  const { lang } = useAuthData();

  useEffect(() => {
    if (!isInitialized) {
      initializeAuth(lang);
    }
  }, [initializeAuth, isInitialized, lang]);

  return {
    isInitialized,
  };
};

// 🔥 Hook للـ Profile Management
export const useProfileActions = () => {
  const { updateProfile, refreshUserProfile } = useAuthActions();
  const { lang } = useAuthData();

  const updateUserProfile = useCallback(
    async (updates: any) => {
      try {
        const result = await updateProfile(updates, lang);
        return result;
      } catch (error) {
        console.error("Profile update error:", error);
        return { success: false, error: "Network error" };
      }
    },
    [updateProfile, lang]
  );

  const refreshProfile = useCallback(async () => {
    try {
      const result = await refreshUserProfile(lang);
      return result;
    } catch (error) {
      console.error("Profile refresh error:", error);
      return { success: false, error: "Network error" };
    }
  }, [refreshUserProfile, lang]);

  return {
    updateUserProfile,
    refreshProfile,
  };
};

// مثال على الاستخدام في React Native Screen
/*
// screens/LoginScreen.tsx
import { useAuthSignIn, useAuthData, useAuthError } from '@/hooks/useAuth';

const LoginScreen = () => {
  const { isLoading } = useAuthData();
  const authError = useAuthError();
  const signIn = useAuthSignIn();
  
  const handleLogin = async () => {
    const result = await signIn(email, password);
    if (result.success) {
      // Navigate to main app
      navigation.navigate('Home');
    }
  };
  
  return (
    <View>
      {authError && <Text style={styles.error}>{authError}</Text>}
      <Button 
        title="Login" 
        onPress={handleLogin}
        disabled={isLoading}
      />
    </View>
  );
};
*/

// مثال على الاستخدام في App.tsx
/*
// App.tsx
import { useAuthInitialization, useAuth } from '@/hooks/useAuth';

const App = () => {
  const { isInitialized, isAppFirstLoad } = useAuthInitialization();
  const { isAuthenticated } = useAuth();
  
  // Handle app state changes
  useAuthAppState();
  
  if (!isInitialized || isAppFirstLoad) {
    return <SplashScreen />;
  }
  
  return (
    <NavigationContainer>
      {isAuthenticated ? <AuthenticatedNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
};
*/
