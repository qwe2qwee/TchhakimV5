import {
  ActivityIndicator,
  NativeScrollEvent,
  NativeSyntheticEvent,
  RefreshControl,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import Animated, {
  interpolate,
  useAnimatedRef,
  useAnimatedStyle,
  useScrollViewOffset,
} from "react-native-reanimated";

import { ThemedView } from "@/components/ThemedView";
import { useBottomTabOverflow } from "@/components/ui/TabBarBackground";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useCallback, useEffect, useRef, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import Sidebar from "./Sidebar";

// Memoize header height calculation
const getHeaderHeight = (screenHeight: number) =>
  Math.min(180, screenHeight * 0.3);

export default function ParallaxScrollView({
  children,
  headerImage,
  loadingMore,
  onEndReached,
  headerBackgroundColor,
  refreshing = false,
  onRefresh,
}: {
  children: React.ReactNode;
  headerImage: React.ReactNode;
  loadingMore?: boolean;
  onEndReached?: () => void;
  headerBackgroundColor?: string;
  refreshing?: boolean;
  onRefresh?: () => void;
}) {
  const { height: screenHeight } = useWindowDimensions();
  const HEADER_HEIGHT = getHeaderHeight(screenHeight);

  const colorScheme = useColorScheme() ?? "light";
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollOffset = useScrollViewOffset(scrollRef);
  const bottom = useBottomTabOverflow();
  const [isScrolling, setIsScrolling] = useState(false);

  // Optimized animated style with stable dependencies
  const headerAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateY: interpolate(
            scrollOffset.value,
            [-HEADER_HEIGHT, 0, HEADER_HEIGHT],
            [-HEADER_HEIGHT * 0.5, 0, HEADER_HEIGHT * 0.5],
            "clamp"
          ),
        },
        {
          scale: interpolate(
            scrollOffset.value,
            [-HEADER_HEIGHT, 0, HEADER_HEIGHT],
            [1.2, 1, 0.95],
            "clamp"
          ),
        },
      ],
    };
  }, []);

  // Optimize scroll handler with throttling
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      setIsScrolling(true);

      // Throttle scroll events
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }

      scrollTimeoutRef.current = setTimeout(() => {
        setIsScrolling(false);
      }, 100);

      // Check for end reached
      const { layoutMeasurement, contentOffset, contentSize } =
        event.nativeEvent;
      const paddingToBottom = 50;
      const isEndReached =
        layoutMeasurement.height + contentOffset.y >=
        contentSize.height - paddingToBottom;

      if (isEndReached && !loadingMore && onEndReached) {
        onEndReached();
      }
    },
    [loadingMore, onEndReached]
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Sidebar />

      <Animated.ScrollView
        ref={scrollRef}
        scrollEventThrottle={16} // Increased smoothness (60fps)
        scrollIndicatorInsets={{ bottom }}
        onScroll={handleScroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottom }}
        removeClippedSubviews={true} // Improve memory usage
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              progressViewOffset={HEADER_HEIGHT} // Proper offset for refresh
            />
          ) : undefined
        }
      >
        {headerImage && (
          <Animated.View
            style={[
              styles.header,
              {
                backgroundColor:
                  headerBackgroundColor ??
                  (colorScheme === "dark" ? "#121212" : "#f3f4f6"),
                height: HEADER_HEIGHT,
              },
              headerAnimatedStyle,
            ]}
          >
            {headerImage}
          </Animated.View>
        )}

        <ThemedView style={styles.content}>
          {children}

          {refreshing && (
            <View style={styles.refreshOverlay}>
              <ActivityIndicator size="large" />
            </View>
          )}
        </ThemedView>

        {loadingMore && (
          <View style={styles.loadingFooter}>
            <ActivityIndicator size="small" />
          </View>
        )}
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f3f4f6",
  },
  header: {
    overflow: "hidden",
    backgroundColor: "#f3f4f6",
  },
  content: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f3f4f6",
    overflow: "hidden",
  },
  refreshOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(243,244,246,0.7)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  loadingFooter: {
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
    height: 60, // Fixed height for stable layout
  },
});
