import { useResponsive } from "@/constants";
import { translationIsSideGuest } from "@/constants/langs/HomeLang";
import { useAuthData } from "@/hooks/useAuth";
import { useAuthStore } from "@/stores/useAuthStore";
import { SidebarProps } from "@/types/home";
import { useSafeNavigate } from "@/utils/useSafeNavigate";
import { useNavigation } from "expo-router";
import React, { useCallback, useEffect, useMemo } from "react";
import {
  Animated,
  Dimensions,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

const IsSideGuest = React.memo(({ onClose, open }: SidebarProps) => {
  const { lang } = useAuthData();
  const t = translationIsSideGuest[lang];
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const responsive = useResponsive();
  const { push } = useSafeNavigate();

  // Get the actual sidebar state from store (this is what controls the sidebar)
  const issidebarOpen = useAuthStore((state) => state.sidebarOpen);
  const setSidebarOpen = useAuthStore((state) => state.setSidebarOpen);

  // Animation value for sliding - memoized to prevent recreation
  const slideAnim = React.useRef(new Animated.Value(-screenWidth)).current;

  // Memoize responsive styles to prevent recalculation
  const responsiveStyles = useMemo(() => {
    const isSmallScreen = screenWidth < 375;
    const isMediumScreen = screenWidth >= 375 && screenWidth < 414;
    const isLargeScreen = screenWidth >= 414;

    // Calculate responsive dimensions
    const sidebarWidth = Math.min(screenWidth * 0.85, 320);
    const headerPaddingTop = insets.top + 20;

    const scaleFactor = isSmallScreen ? 0.9 : isMediumScreen ? 0.95 : 1.0;

    return {
      overlay: {
        position: "absolute" as const,
        left: 0,
        top: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        zIndex: 9901,
      },
      sidebar: {
        position: "absolute" as const,
        top: 0,
        bottom: 0,
        width: sidebarWidth,
        backgroundColor: "#FFFFFF",
        elevation: 12,
        shadowColor: "#000",
        shadowOffset: { width: 2, height: 0 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        paddingBottom: Math.max(screenHeight * 0.1, 80),
        zIndex: 90000,
      },
      header: {
        backgroundColor: "#FF6E4E",
        paddingTop: headerPaddingTop,
        paddingBottom: 20 * scaleFactor,
        paddingHorizontal: 20 * scaleFactor,
      },
      headerRow: {
        flexDirection: "row" as const,
        justifyContent: "space-between" as const,
        alignItems: "center" as const,
        marginBottom: 8 * scaleFactor,
      },
      headerTitle: {
        fontSize: Math.max(22 * scaleFactor, 18),
        fontWeight: "700" as const,
        color: "#ffffff",
      },
      closeButton: {
        padding: 10 * scaleFactor,
        borderRadius: 80,
        backgroundColor: "rgba(255, 255, 255, 0.2)",
        minWidth: 40 * scaleFactor,
        minHeight: 40 * scaleFactor,
        justifyContent: "center" as const,
        alignItems: "center" as const,
      },
      closeText: {
        color: "#ffffff",
        fontSize: Math.max(16 * scaleFactor, 14),
        fontWeight: "600" as const,
      },
      subtitle: {
        fontSize: Math.max(14 * scaleFactor, 12),
        color: "rgba(255, 255, 255, 0.8)",
        fontWeight: "400" as const,
      },
      content: {
        flex: 1,
        justifyContent: "center" as const,
        alignItems: "center" as const,
        paddingHorizontal: Math.max(40 * scaleFactor, 20),
      },
      contentCard: {
        backgroundColor: "#f9f9f9",
        padding: Math.max(32 * scaleFactor, 24),
        borderRadius: 16 * scaleFactor,
        alignItems: "center" as const,
        width: responsive.width(90),
        maxWidth: 280,
      },

      lockIcon: {
        fontSize: Math.max(48 * scaleFactor, 36),
        marginBottom: 16 * scaleFactor,
      },
      loginTitle: {
        fontSize: Math.max(18 * scaleFactor, 16),
        fontWeight: "600" as const,
        color: "#010035",
        textAlign: "center" as const,
        marginBottom: 8 * scaleFactor,
      },
      loginPrompt: {
        fontSize: Math.max(14 * scaleFactor, 12),
        color: "#707070",
        textAlign: "center" as const,
        marginBottom: 24 * scaleFactor,
        lineHeight: Math.max(20 * scaleFactor, 16),
      },
      loginButton: {
        backgroundColor: "#FF6E4E",
        paddingHorizontal: 24 * scaleFactor,
        paddingVertical: 12 * scaleFactor,
        borderRadius: 8 * scaleFactor,
        width: responsive.width(60),
        minHeight: 48 * scaleFactor,
        justifyContent: "center" as const,
        alignItems: "center" as const,
      },
      loginButtonText: {
        color: "#FFFFFF",
        fontSize: Math.max(16 * scaleFactor, 14),
        fontWeight: "600" as const,
        textAlign: "center" as const,
      },
    };
  }, [screenWidth, screenHeight]);

  // Memoize the sidebar width for animation
  const sidebarWidth = useMemo(
    () => Math.min(screenWidth * 0.85, 320),
    [screenWidth]
  );

  // Auto-close sidebar on navigation
  useEffect(() => {
    const unsubscribe = navigation.addListener("blur", () => {
      setSidebarOpen(false);
    });

    return unsubscribe;
  }, []);

  // Animate sidebar when store state changes
  useEffect(() => {
    if (issidebarOpen) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: false,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: -sidebarWidth,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  }, [issidebarOpen, slideAnim, sidebarWidth]);

  // Memoize handlers to prevent recreation
  const handleClose = useCallback(() => {
    setSidebarOpen(false);
  }, [setSidebarOpen]);

  const handleLogin = useCallback(() => {
    push("/(auth)");
    handleClose();
  }, [handleClose]);

  // Don't render anything if not open
  if (!issidebarOpen) {
    return null;
  }

  return (
    <>
      {/* Overlay */}
      <TouchableOpacity
        style={responsiveStyles.overlay}
        onPress={handleClose}
        activeOpacity={1}
        accessible={true}
        accessibilityLabel="Close sidebar by tapping overlay"
        accessibilityRole="button"
      />

      {/* Animated Sidebar */}
      <Animated.View
        style={[
          responsiveStyles.sidebar,
          {
            left: slideAnim,
          },
        ]}
      >
        {/* Header */}
        <View style={responsiveStyles.header}>
          <View style={responsiveStyles.headerRow}>
            <Text
              style={responsiveStyles.headerTitle}
              numberOfLines={1}
              adjustsFontSizeToFit={true}
              minimumFontScale={0.8}
            >
              {t.messages}
            </Text>
            <TouchableOpacity
              onPress={handleClose}
              style={responsiveStyles.closeButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessible={true}
              accessibilityLabel="Close sidebar"
              accessibilityRole="button"
              accessibilityHint="Tap to close the sidebar"
            >
              <Text style={responsiveStyles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>
          <Text
            style={responsiveStyles.subtitle}
            numberOfLines={2}
            adjustsFontSizeToFit={true}
            minimumFontScale={0.8}
          >
            {t.please_login}
          </Text>
        </View>

        {/* Login Required Content */}
        <View style={responsiveStyles.content}>
          <View style={responsiveStyles.contentCard}>
            <Text style={responsiveStyles.lockIcon}>🔒</Text>
            <Text
              style={responsiveStyles.loginTitle}
              numberOfLines={2}
              adjustsFontSizeToFit={true}
              minimumFontScale={0.8}
            >
              {t.login_required}
            </Text>
            <Text
              style={responsiveStyles.loginPrompt}
              numberOfLines={4}
              adjustsFontSizeToFit={true}
              minimumFontScale={0.8}
            >
              {t.login_prompt}
            </Text>
            <TouchableOpacity
              style={responsiveStyles.loginButton}
              onPress={handleLogin}
              hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
              accessible={true}
              accessibilityLabel="Login now"
              accessibilityRole="button"
              accessibilityHint="Tap to navigate to login screen"
            >
              <Text
                style={responsiveStyles.loginButtonText}
                numberOfLines={1}
                adjustsFontSizeToFit={true}
                minimumFontScale={0.8}
              >
                {t.login_now}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>
    </>
  );
});

// Add display name for debugging
IsSideGuest.displayName = "IsSideGuest";

export default IsSideGuest;
