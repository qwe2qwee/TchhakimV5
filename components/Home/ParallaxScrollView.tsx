import {
  ActivityIndicator,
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

import { useBottomTabOverflow } from "@/components/ui/TabBarBackground";
import { useColorScheme } from "@/hooks/useColorScheme";
import React, { useCallback, useMemo, useRef } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import Sidebar from "./Sidebar";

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
  const itemKeysRef = useRef<Set<string>>(new Set());

  // Convert children to array for virtualization
  const childArray = useMemo(() => {
    return React.Children.toArray(children).map((child, index) => {
      let key = `child-${index}`;
      if (React.isValidElement(child) && child.key) {
        key = child.key.toString();
      }

      // Deduplicate keys
      if (itemKeysRef.current.has(key)) {
        key = `${key}-${index}`;
      }
      itemKeysRef.current.add(key);

      return {
        key,
        element: child,
      };
    });
  }, [children]);

  // Optimized header animation
  const headerAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateY: interpolate(
            scrollOffset.value,
            [-HEADER_HEIGHT, 0, HEADER_HEIGHT],
            [-HEADER_HEIGHT * 0.3, 0, HEADER_HEIGHT * 0.4],
            "clamp"
          ),
        },
        {
          scale: interpolate(
            scrollOffset.value,
            [-HEADER_HEIGHT, 0, HEADER_HEIGHT],
            [1.15, 1, 0.98],
            "clamp"
          ),
        },
      ],
    };
  }, [HEADER_HEIGHT]);

  // Optimized render item
  const renderItem = useCallback(
    ({ item }: { item: { element: React.ReactNode } }) => (
      <View collapsable={false}>{item.element}</View>
    ),
    []
  );

  // Virtualized list footer
  const ListFooter = useMemo(
    () =>
      loadingMore ? (
        <View style={styles.loadingFooter}>
          <ActivityIndicator size="small" />
        </View>
      ) : null,
    [loadingMore]
  );

  // Virtualized list header
  const ListHeader = useMemo(
    () =>
      headerImage ? (
        <Animated.View
          style={[
            styles.header,
            {
              backgroundColor:
                headerBackgroundColor ??
                (colorScheme === "dark" ? "#fff" : "#fff"),
              height: HEADER_HEIGHT,
            },
            headerAnimatedStyle,
          ]}
        >
          {headerImage}
        </Animated.View>
      ) : null,
    [
      headerImage,
      headerBackgroundColor,
      colorScheme,
      HEADER_HEIGHT,
      headerAnimatedStyle,
    ]
  );

  return (
    <SafeAreaView style={styles.container}>
      <Sidebar />

      <Animated.FlatList
        ref={scrollRef}
        data={childArray}
        renderItem={renderItem}
        keyExtractor={(item) => item.key}
        scrollEventThrottle={16}
        scrollIndicatorInsets={{ bottom }}
        contentContainerStyle={{ paddingBottom: bottom }}
        removeClippedSubviews={true}
        initialNumToRender={10}
        maxToRenderPerBatch={5}
        windowSize={11}
        updateCellsBatchingPeriod={50}
        ListHeaderComponent={ListHeader}
        ListFooterComponent={ListFooter}
        refreshing={refreshing}
        onRefresh={onRefresh}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.5}
        progressViewOffset={HEADER_HEIGHT}
        showsVerticalScrollIndicator={false}
      />

      {refreshing && (
        <View style={styles.refreshOverlay}>
          <ActivityIndicator size="large" />
        </View>
      )}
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
    height: 60,
  },
});
