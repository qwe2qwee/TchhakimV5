import { router } from "expo-router";
import React, { memo, useCallback, useRef, useState } from "react";
import {
  AccessibilityRole,
  Alert,
  Animated,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { icons } from "../../constants";

// Define language type for better type safety
type Language = "en" | "ar" | "fr";

// Define navigation types
type NavigationPath = string;
type NavigationParams = Record<string, any>;

// Define the translations for ar, en, and fr
const translations: Record<Language, Record<string, string>> = {
  en: {
    navigate: "Navigate",
    navigationError: "Navigation Error",
    loading: "Loading...",
    retry: "Retry",
  },
  ar: {
    navigate: "انتقل",
    navigationError: "خطأ في التنقل",
    loading: "جار التحميل...",
    retry: "إعادة المحاولة",
  },
  fr: {
    navigate: "Naviguer",
    navigationError: "Erreur de navigation",
    loading: "Chargement...",
    retry: "Réessayer",
  },
};

// Enhanced props interface
interface ListCProps {
  title: string;
  icon: number;
  to: NavigationPath;
  language: Language;
  disabled?: boolean;
  loading?: boolean;
  onPress?: (to: NavigationPath) => void | Promise<void>;
  onError?: (error: Error, to: NavigationPath) => void;
  params?: NavigationParams;
  badge?: string | number;
  subtitle?: string;
  showArrow?: boolean;
  testID?: string;
  accessibilityLabel?: string;
  containerStyle?: object;
  textStyle?: object;
  iconStyle?: object;
  arrowStyle?: object;
  hapticFeedback?: boolean;
  debounceTime?: number;
}

// Simple debounce utility
const debounce = (func: Function, delay: number) => {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: any[]) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(null, args), delay);
  };
};

const ListC: React.FC<ListCProps> = memo(
  ({
    title,
    icon,
    to,
    language,
    disabled = false,
    loading = false,
    onPress,
    onError,
    params,
    badge,
    subtitle,
    showArrow = true,
    testID,
    accessibilityLabel,
    containerStyle,
    textStyle,
    iconStyle,
    arrowStyle,
    hapticFeedback = true,
    debounceTime = 300,
  }) => {
    const t = translations[language];
    const isRTL = language === "ar";
    const [isPressed, setIsPressed] = useState(false);
    const scaleValue = useRef(new Animated.Value(1)).current;
    const [navigationInProgress, setNavigationInProgress] = useState(false);

    // Clean and normalize the navigation path
    const normalizeNavigationPath = (path: string): string => {
      if (!path || path.trim() === "") {
        console.warn("Empty navigation path provided");
        return "";
      }

      // Remove leading slash if present, expo-router handles this
      const cleanPath = path.startsWith("/") ? path.slice(1) : path;

      // Handle special cases
      if (cleanPath === "home") {
        return "/"; // Root path
      }

      return cleanPath;
    };

    // Enhanced navigation handler
    const handleNavigation = useCallback(
      async (navigationPath: NavigationPath) => {
        if (navigationInProgress) {
          console.log("Navigation already in progress, ignoring");
          return;
        }

        const cleanPath = normalizeNavigationPath(navigationPath);

        if (!cleanPath && cleanPath !== "/") {
          const error = new Error("Invalid navigation path");
          console.error("Navigation error:", error);
          onError?.(error, navigationPath);
          Alert.alert("Error", t.navigationError);
          return;
        }

        setNavigationInProgress(true);

        try {
          console.log("Navigating to:", cleanPath, "with params:", params);

          // Use different navigation methods based on path
          if (params && Object.keys(params).length > 0) {
            // Navigate with parameters
            await router.push({
              pathname: cleanPath as any,
              params: params,
            });
          } else {
            // Simple navigation
            await router.push(cleanPath as any);
          }

          console.log("Navigation successful");
        } catch (error) {
          console.error("Navigation failed:", error);
          onError?.(error as Error, navigationPath);

          Alert.alert("Error", t.navigationError, [
            {
              text: t.retry,
              onPress: () => {
                setNavigationInProgress(false);
                setTimeout(() => handleNavigation(navigationPath), 100);
              },
            },
            {
              text: "Cancel",
              style: "cancel",
              onPress: () => setNavigationInProgress(false),
            },
          ]);
        } finally {
          // Reset navigation state after a delay
          setTimeout(() => {
            setNavigationInProgress(false);
          }, 1000);
        }
      },
      [params, onError, t, navigationInProgress]
    );

    // Debounced press handler
    const debouncedPress = useCallback(
      debounce(async () => {
        if (disabled || loading || navigationInProgress) return;

        console.log("Item pressed:", title, "navigating to:", to);

        // Custom onPress handler takes precedence
        if (onPress) {
          try {
            await onPress(to);
          } catch (error) {
            console.error("Custom onPress error:", error);
            onError?.(error as Error, to);
          }
          return;
        }

        await handleNavigation(to);
      }, debounceTime),
      [
        disabled,
        loading,
        navigationInProgress,
        onPress,
        to,
        handleNavigation,
        debounceTime,
      ]
    );

    // Animation handlers
    const handlePressIn = useCallback(() => {
      if (disabled || loading || navigationInProgress) return;

      setIsPressed(true);
      Animated.spring(scaleValue, {
        toValue: 0.95,
        useNativeDriver: true,
        tension: 300,
        friction: 20,
      }).start();
    }, [disabled, loading, navigationInProgress, scaleValue]);

    const handlePressOut = useCallback(() => {
      setIsPressed(false);
      Animated.spring(scaleValue, {
        toValue: 1,
        useNativeDriver: true,
        tension: 300,
        friction: 20,
      }).start();
    }, [scaleValue]);

    // Render badge if provided
    const renderBadge = () => {
      if (!badge) return null;

      return (
        <View style={[styles.badge, isRTL ? styles.badgeRTL : styles.badgeLTR]}>
          <Text style={styles.badgeText}>
            {typeof badge === "number" && badge > 99 ? "99+" : badge}
          </Text>
        </View>
      );
    };

    // Render loading indicator
    const renderLoadingIndicator = () => {
      if (!loading && !navigationInProgress) return null;

      return (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>{t.loading}</Text>
        </View>
      );
    };

    const isDisabled = disabled || loading || navigationInProgress;

    return (
      <View
        style={[
          styles.container,
          containerStyle,
          isDisabled && styles.disabledContainer,
        ]}
      >
        <Animated.View style={{ transform: [{ scale: scaleValue }] }}>
          <TouchableOpacity
            onPress={debouncedPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            disabled={isDisabled}
            style={[
              styles.touchable,
              isRTL ? styles.touchableRTL : styles.touchableLTR,
              isDisabled && styles.disabledTouchable,
              isPressed && styles.pressedTouchable,
            ]}
            activeOpacity={0.7}
            testID={testID}
            accessibilityRole={"button" as AccessibilityRole}
            accessibilityLabel={accessibilityLabel || title}
            accessibilityState={{
              disabled: isDisabled,
            }}
          >
            <View
              style={[
                styles.contentContainer,
                isRTL ? styles.contentRTL : styles.contentLTR,
              ]}
            >
              <View style={styles.iconContainer}>
                <Image
                  source={icon}
                  style={[
                    styles.icon,
                    isRTL ? styles.iconRTL : styles.iconLTR,
                    isDisabled && styles.disabledIcon,
                    iconStyle,
                  ]}
                  resizeMode="contain"
                />
                {renderBadge()}
              </View>

              <View style={styles.textContainer}>
                <Text
                  style={[
                    styles.title,
                    isRTL ? styles.titleRTL : styles.titleLTR,
                    isDisabled && styles.disabledText,
                    textStyle,
                  ]}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {title || t.navigate}
                </Text>

                {subtitle && (
                  <Text
                    style={[styles.subtitle, isDisabled && styles.disabledText]}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {subtitle}
                  </Text>
                )}
              </View>
            </View>

            {renderLoadingIndicator()}

            {showArrow && !loading && !navigationInProgress && (
              <Image
                source={icons.leftArrow}
                style={[
                  styles.arrow,
                  {
                    transform: [{ rotate: isRTL ? "180deg" : "0deg" }],
                  },
                  isDisabled && styles.disabledArrow,
                  arrowStyle,
                ]}
                resizeMode="contain"
              />
            )}
          </TouchableOpacity>
        </Animated.View>
      </View>
    );
  }
);

// Styles
const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    borderBottomColor: "#D2D2D2",
    marginBottom: 16,
  },
  disabledContainer: {
    opacity: 0.6,
  },
  touchable: {
    width: "100%",
    paddingVertical: 12,
    paddingHorizontal: 4,
    justifyContent: "space-between",
    alignItems: "center",
    minHeight: 48,
    borderRadius: 8,
  },
  touchableLTR: {
    flexDirection: "row",
  },
  touchableRTL: {
    flexDirection: "row-reverse",
  },
  disabledTouchable: {
    opacity: 0.6,
  },
  pressedTouchable: {
    backgroundColor: "rgba(0,0,0,0.05)",
  },
  contentContainer: {
    alignItems: "center",
    flex: 1,
  },
  contentLTR: {
    flexDirection: "row",
  },
  contentRTL: {
    flexDirection: "row-reverse",
  },
  iconContainer: {
    position: "relative",
  },
  icon: {
    width: 20,
    height: 20,
  },
  iconLTR: {
    marginRight: 12,
  },
  iconRTL: {
    marginLeft: 12,
  },
  disabledIcon: {
    opacity: 0.5,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    color: "#000",
    fontWeight: "500",
  },
  titleLTR: {
    textAlign: "left",
  },
  titleRTL: {
    textAlign: "right",
  },
  subtitle: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  disabledText: {
    color: "#999",
  },
  arrow: {
    width: 16,
    height: 16,
    marginLeft: 8,
  },
  disabledArrow: {
    opacity: 0.3,
  },
  badge: {
    position: "absolute",
    backgroundColor: "#FF3B30",
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
  },
  badgeLTR: {
    top: -8,
    right: -8,
  },
  badgeRTL: {
    top: -8,
    left: -8,
  },
  badgeText: {
    color: "white",
    fontSize: 12,
    fontWeight: "bold",
  },
  loadingContainer: {
    marginRight: 8,
  },
  loadingText: {
    fontSize: 12,
    color: "#666",
  },
});

ListC.displayName = "ListC";

export default ListC;
export type { Language, ListCProps, NavigationPath };
