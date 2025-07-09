import {
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import Animated, {
  FadeIn,
  interpolate,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { THEME } from "@/constants";
import { useColorScheme } from "@/hooks/useColorScheme";
import React, { useCallback, useMemo, useRef } from "react";

export default function SearchScrollView({
  children,
  loadingMore,
  onEndReached,
  refreshing = false,
  onRefresh,
}: {
  children: React.ReactNode;
  loadingMore?: boolean;
  onEndReached?: () => void;
  refreshing?: boolean;
  onRefresh?: () => void;
}) {
  const { height: screenHeight } = useWindowDimensions();
  const colorScheme = useColorScheme() ?? "light";
  const scrollRef = useAnimatedRef<Animated.FlatList<any>>();
  const scrollY = useSharedValue(0);
  const showScrollTop = useSharedValue(0);
  const itemKeysRef = useRef<Set<string>>(new Set());

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
      const shouldShow = event.contentOffset.y > 300;
      showScrollTop.value = withSpring(shouldShow ? 1 : 0, {
        damping: 15,
        stiffness: 100,
      });
    },
  });

  const childArray = useMemo(() => {
    itemKeysRef.current.clear();
    return React.Children.toArray(children).map((child, index) => {
      let key = `child-${index}`;
      if (React.isValidElement(child) && child.key) {
        key = child.key.toString();
      }
      if (itemKeysRef.current.has(key)) {
        key = `${key}-${index}`;
      }
      itemKeysRef.current.add(key);
      return { key, element: child };
    });
  }, [children]);

  const scrollTopButtonStyle = useAnimatedStyle(() => {
    return {
      opacity: showScrollTop.value,
      transform: [
        { scale: showScrollTop.value },
        {
          translateY: interpolate(
            showScrollTop.value,
            [0, 1],
            [50, 0],
            "clamp"
          ),
        },
      ],
    };
  });

  const renderItem = useCallback(
    ({ item }: { item: { element: React.ReactNode } }) => (
      <View>{item.element}</View>
    ),
    []
  );

  const handleEndReached = useCallback(() => {
    if (!loadingMore && onEndReached) {
      onEndReached();
    }
  }, [loadingMore, onEndReached]);

  const scrollToTop = useCallback(() => {
    scrollRef.current?.scrollToOffset({ offset: 0, animated: true });
  }, []);

  const ListFooter = useMemo(() => {
    if (!loadingMore) return null;
    return (
      <View style={styles.loadingFooter}>
        <ActivityIndicator
          size="small"
          color={colorScheme === "dark" ? "#000" : "#000"}
        />
        <Animated.Text
          entering={FadeIn.duration(300)}
          style={[
            styles.loadingText,
            { color: colorScheme === "dark" ? "#000" : "#000" },
          ]}
        >
          جاري تحميل المزيد...
        </Animated.Text>
      </View>
    );
  }, [loadingMore, colorScheme]);

  return (
    <>
      <Animated.FlatList
        keyboardShouldPersistTaps="handled"
        ref={scrollRef}
        data={childArray}
        renderItem={renderItem}
        keyExtractor={(item) => item.key}
        scrollEventThrottle={16}
        onScroll={scrollHandler}
        contentContainerStyle={{ flexGrow: 1 }}
        removeClippedSubviews={true}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={15}
        updateCellsBatchingPeriod={50}
        ListFooterComponent={ListFooter}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.3}
        refreshing={refreshing}
        onRefresh={onRefresh}
        progressViewOffset={0}
        showsVerticalScrollIndicator={false}
      />

      <Animated.View style={[styles.scrollTopButton, scrollTopButtonStyle]}>
        <TouchableOpacity
          onPress={scrollToTop}
          style={styles.scrollTopButtonTouch}
        >
          <Animated.Text style={styles.scrollTopButtonText}>↑</Animated.Text>
        </TouchableOpacity>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  loadingFooter: {
    paddingVertical: 20,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
  },
  loadingText: {
    fontSize: 14,
    fontWeight: "500",
  },
  scrollTopButton: {
    position: "absolute",
    bottom: 40,
    right: 16,
    zIndex: 100,
  },
  scrollTopButtonTouch: {
    backgroundColor: THEME.COLORS.primary + "90",
    width: 30,
    height: 30,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollTopButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
});
