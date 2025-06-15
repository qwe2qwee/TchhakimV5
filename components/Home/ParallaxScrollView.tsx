import type { PropsWithChildren, ReactElement } from "react";
import {
  ActivityIndicator,
  NativeScrollEvent,
  NativeSyntheticEvent,
  RefreshControl,
  StyleSheet,
  View,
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
import { useAuthStore } from "@/stores/useAuthStore";
import { SafeAreaView } from "react-native-safe-area-context";
import Sidebar from "./Sidebar";

const HEADER_HEIGHT = 180;

type Props = PropsWithChildren<{
  headerImage?: ReactElement;
  headerBackgroundColor: { dark: string; light: string };
  refreshing?: boolean;
  onRefresh?: () => void;
  onEndReached?: () => void;
  loadingMore?: boolean;
}>;

export default function ParallaxScrollView({
  children,
  headerImage,
  loadingMore,
  onEndReached,
  headerBackgroundColor,
  refreshing = false,
  onRefresh,
}: Props) {
  const colorScheme = useColorScheme() ?? "light";
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollOffset = useScrollViewOffset(scrollRef);
  const bottom = useBottomTabOverflow();

  const issidebarOpen = useAuthStore((state) => state.sidebarOpen);
  const setSidebarOpen = useAuthStore((state) => state.setSidebarOpen);

  const user = useAuthStore((state) => state.user);
  const isGuest = !user || user.isGuest;

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          scrollOffset.value,
          [-HEADER_HEIGHT, 0, HEADER_HEIGHT],
          [-HEADER_HEIGHT / 2, 0, HEADER_HEIGHT * 0.75]
        ),
      },
      {
        scale: interpolate(
          scrollOffset.value,
          [-HEADER_HEIGHT, 0, HEADER_HEIGHT],
          [2, 1, 1]
        ),
      },
    ],
  }));

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const isEndReached =
      layoutMeasurement.height + contentOffset.y >= contentSize.height - 100;

    if (isEndReached && !loadingMore && onEndReached) {
      onEndReached();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Sidebar
        open={issidebarOpen}
        onClose={() => setSidebarOpen(false)}
        isGuest={isGuest}
      />

      <Animated.ScrollView
        ref={scrollRef}
        scrollEventThrottle={16}
        scrollIndicatorInsets={{ bottom }}
        onScroll={handleScroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottom }}
        refreshControl={
          onRefresh ? (
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          ) : undefined
        }
      >
        {/* Parallax Header */}
        {headerImage && (
          <Animated.View
            style={[
              styles.header,
              {
                backgroundColor: headerBackgroundColor[colorScheme],
                paddingTop: 32,
              },
              headerAnimatedStyle,
            ]}
          >
            {headerImage}
          </Animated.View>
        )}

        {/* Main content */}
        <ThemedView style={styles.content}>
          {/* Show spinner if first-load */}
          {refreshing &&
          (!children || (Array.isArray(children) && children.length === 0)) ? (
            <View style={{ paddingTop: 50, alignItems: "center" }}>
              <ActivityIndicator size="large" />
            </View>
          ) : (
            children
          )}
        </ThemedView>

        {/* Bottom loader for pagination */}
        {loadingMore && (
          <View style={{ padding: 16, alignItems: "center" }}>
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
    position: "relative",
  },
  header: {
    height: HEADER_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  content: {
    flex: 1,
    padding: 6,
    paddingBottom: 14,
    backgroundColor: "#f3f4f6",
    gap: 2,
    overflow: "hidden",
  },
});
