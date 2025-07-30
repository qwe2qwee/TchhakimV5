import { translationsProfile } from "@/constants/langs/ProfileLang";
import { useSafeNavigate } from "@/utils/useSafeNavigate";

import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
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

// Enhanced props interface
interface ListCProps {
  title: string;
  icon: number;
  id: string;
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
  activeOpacity?: number;
}

// Enhanced and optimized debounce with cleanup
const createDebounce = (func: Function, delay: number) => {
  let timeoutId: ReturnType<typeof setTimeout>;

  const debouncedFn = (...args: any[]) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(null, args), delay);
  };

  // Add cleanup function
  debouncedFn.cancel = () => {
    clearTimeout(timeoutId);
  };

  return debouncedFn;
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
    id,
    badge,
    subtitle,
    showArrow = true,
    testID,
    accessibilityLabel,
    containerStyle,
    textStyle,
    iconStyle,
    arrowStyle,
    debounceTime = 300,
    activeOpacity = 0.7,
  }) => {
    const t = translationsProfile[language] || translationsProfile.en; // Fallback to English if translation not found
    const isRTL = language === "ar";
    const [isPressed, setIsPressed] = useState(false);
    const scaleValue = useRef(new Animated.Value(1)).current;
    const [navigationInProgress, setNavigationInProgress] = useState(false);
    const { push } = useSafeNavigate();

    // Clean and normalize the navigation path
    const normalizeNavigationPath = useCallback((path: string): string => {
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
    }, []);

    // Enhanced navigation handler with better error handling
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

          // Enhanced error with proper translation fallback
          const errorMessage = t.navigationError || "Navigation error occurred";
          const retryText = t.retry || "Retry";
          const cancelText = t.cancel || "Cancel";

          Alert.alert(t.error || "Error", errorMessage, [
            {
              text: retryText,
              onPress: () => {
                setNavigationInProgress(false);
                setTimeout(() => handleNavigation(navigationPath), 100);
              },
            },
            {
              text: cancelText,
              style: "cancel",
              onPress: () => setNavigationInProgress(false),
            },
          ]);
          return;
        }

        setNavigationInProgress(true);

        try {
          console.log("Navigating to:", cleanPath, "with params:", params);

          // Use different navigation methods based on path
          if (params && Object.keys(params).length > 0) {
            // Navigate with parameters
            push({
              pathname: cleanPath as any,
              params: params,
            });
          } else {
            // Simple navigation
            push(cleanPath as any);
          }

          console.log("Navigation successful");
        } catch (error) {
          console.error("Navigation failed:", error);
          onError?.(error as Error, navigationPath);

          const errorMessage = t.navigationError || "Navigation error occurred";
          const retryText = t.retry || "Retry";
          const cancelText = t.cancel || "Cancel";

          Alert.alert(t.error || "Error", errorMessage, [
            {
              text: retryText,
              onPress: () => {
                setNavigationInProgress(false);
                setTimeout(() => handleNavigation(navigationPath), 100);
              },
            },
            {
              text: cancelText,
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
      [params, onError, t, navigationInProgress, normalizeNavigationPath]
    );

    // Memoized debounced press handler for better performance
    const debouncedPress = useMemo(() => {
      const pressHandler = async () => {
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
      };

      return createDebounce(pressHandler, debounceTime);
    }, [
      disabled,
      loading,
      navigationInProgress,
      onPress,
      to,
      handleNavigation,
      debounceTime,
      title,
      onError,
    ]);

    // Cleanup debounce on unmount
    useEffect(() => {
      return () => {
        if (debouncedPress.cancel) {
          debouncedPress.cancel();
        }
      };
    }, [debouncedPress]);

    // Enhanced animation handlers with better spring configuration
    const handlePressIn = useCallback(() => {
      if (disabled || loading || navigationInProgress) return;

      setIsPressed(true);
      Animated.spring(scaleValue, {
        toValue: 0.95,
        useNativeDriver: true,
        speed: 20,
        bounciness: 10,
        // Alternative configurations for smoother animation
        // tension: 300,
        // friction: 20,
      }).start();
    }, [disabled, loading, navigationInProgress, scaleValue]);

    const handlePressOut = useCallback(() => {
      setIsPressed(false);
      Animated.spring(scaleValue, {
        toValue: 1,
        useNativeDriver: true,
        speed: 20,
        bounciness: 10,
        // Alternative configurations for smoother animation
        // tension: 300,
        // friction: 20,
      }).start();
    }, [scaleValue]);

    // Render badge if provided
    const renderBadge = useCallback(() => {
      if (!badge) return null;

      return (
        <View style={[styles.badge, isRTL ? styles.badgeRTL : styles.badgeLTR]}>
          <Text style={styles.badgeText}>
            {typeof badge === "number" && badge > 99 ? "99+" : badge}
          </Text>
        </View>
      );
    }, [badge, isRTL]);

    // Render loading indicator
    const renderLoadingIndicator = useCallback(() => {
      if (!loading && !navigationInProgress) return null;

      return (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>
            {loading || navigationInProgress ? t.loading || "Loading..." : ""}
          </Text>
        </View>
      );
    }, [loading, navigationInProgress, t]);

    const isDisabled = disabled || loading || navigationInProgress;

    return (
      <View
        style={[
          styles.container,
          containerStyle,
          isDisabled && styles.disabledContainer,
          id === "support" && {
            borderBottomWidth: 0,
            marginBottom: 2,
          },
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
            activeOpacity={activeOpacity}
            testID={testID}
            accessibilityRole={"button" as AccessibilityRole}
            accessibilityLabel={accessibilityLabel || title}
            accessibilityState={{
              disabled: isDisabled,
              busy: loading || navigationInProgress,
            }}
            accessibilityHint={
              isDisabled
                ? t.disabledHint || "This button is disabled"
                : t.navigationHint || "Double tap to navigate"
            }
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
                  {title || t.navigate || "Navigate"}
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
                  isDisabled && styles.disabledIcon,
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

// Enhanced styles with better visual feedback
const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    marginBottom: 0,
    borderColor: "#D2D2D2",
  },
  disabledContainer: {
    opacity: 0.6,
  },
  touchable: {
    width: "100%",
    paddingVertical: 7,
    paddingHorizontal: 4,
    justifyContent: "space-between",
    alignItems: "center",
    minHeight: 35,
    borderRadius: 8,
    // Enhanced touch feedback

    borderWidth: 1,
    borderColor: "transparent",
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
    borderColor: "rgba(0,0,0,0.1)",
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
    opacity: 0.4,
  },
  textContainer: {
    flex: 1,
    marginBottom: 3,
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
  badge: {
    position: "absolute",
    backgroundColor: "#FF3B30",
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
    // Enhanced badge styling
    borderWidth: 2,
    borderColor: "white",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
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
export type { Language, ListCProps, NavigationParams, NavigationPath };
