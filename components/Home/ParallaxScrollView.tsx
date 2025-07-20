import {
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  View,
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

import { useBottomTabOverflow } from "@/components/ui/TabBarBackground";
import { THEME } from "@/constants";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useResponsive } from "@/hooks/useResponsive";
import React, { useCallback, useMemo, useRef } from "react";
import Sidebar from "./Sidebar";

// ✅ ديناميكي بشكل متوازن
const getHeaderHeight = (screenHeight: number) =>
  Math.min(Math.max(screenHeight * 0.22, 100), 160);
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
  const {
    height: screenHeight,
    isSmallScreen,
    isLargeScreen,
  } = useResponsive();
  const TABSBUTONSAREAE = useMemo(() => {
    if (isSmallScreen) return 100;
    if (isLargeScreen) return 80;
    return Math.min(Math.max(screenHeight * 0.22, 100), 60); // متوازن
  }, [screenHeight, isSmallScreen, isLargeScreen]);
  const HEADER_HEIGHT = useMemo(() => {
    if (isSmallScreen) return 100;
    if (isLargeScreen) return 174;
    return Math.min(Math.max(screenHeight * 0.22, 100), 160); // متوازن
  }, [screenHeight, isSmallScreen, isLargeScreen]);

  const colorScheme = useColorScheme() ?? "light";
  const scrollRef = useAnimatedRef<Animated.FlatList<any>>();
  const scrollY = useSharedValue(0);
  const showScrollTop = useSharedValue(0);
  const bottom = useBottomTabOverflow();
  const itemKeysRef = useRef<Set<string>>(new Set());

  // Scroll handler
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;

      // إظهار الزر بعد التمرير 300px
      const shouldShow = event.contentOffset.y > 300;
      showScrollTop.value = withSpring(shouldShow ? 1 : 0, {
        damping: 15,
        stiffness: 100,
      });
    },
  });

  // تحويل الأطفال إلى مصفوفة مع مفاتيح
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

  const headerAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateY: interpolate(
            scrollY.value,
            [-HEADER_HEIGHT, 0, HEADER_HEIGHT],
            [-HEADER_HEIGHT * 0.3, 0, HEADER_HEIGHT * 0.4],
            "clamp"
          ),
        },
        {
          scale: interpolate(
            scrollY.value,
            [-HEADER_HEIGHT, 0, HEADER_HEIGHT],
            [1.15, 1, 0.98],
            "clamp"
          ),
        },
      ],
    };
  }, [HEADER_HEIGHT]);

  // أنيميشن زر الرجوع للأعلى
  const scrollTopButtonStyle = useAnimatedStyle(() => {
    return {
      opacity: showScrollTop.value,
      transform: [
        {
          scale: showScrollTop.value,
        },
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
      <View style={{ paddingTop: 12 }}>{item.element}</View>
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

  const ListHeader = useMemo(
    () =>
      headerImage ? (
        <Animated.View
          style={[
            styles.header,
            {
              backgroundColor: headerBackgroundColor ?? "#fff",
              height: HEADER_HEIGHT - bottom,
            },
            headerAnimatedStyle,
          ]}
        >
          {headerImage}
        </Animated.View>
      ) : null,
    [headerImage, headerBackgroundColor, HEADER_HEIGHT, headerAnimatedStyle]
  );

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
      <Sidebar />
      <Animated.FlatList
        ref={scrollRef}
        data={childArray}
        renderItem={renderItem}
        keyExtractor={(item) => item.key}
        scrollEventThrottle={16}
        onScroll={scrollHandler}
        scrollIndicatorInsets={{ bottom }}
        contentContainerStyle={{ paddingBottom: TABSBUTONSAREAE, flexGrow: 1 }}
        // أداء
        removeClippedSubviews={true}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={15}
        updateCellsBatchingPeriod={50}
        // رأس وقاع القائمة
        ListHeaderComponent={ListHeader}
        ListFooterComponent={ListFooter}
        // تحميل المزيد
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.3}
        refreshing={refreshing}
        onRefresh={onRefresh}
        progressViewOffset={HEADER_HEIGHT}
        showsVerticalScrollIndicator={false}
      />

      {/* زر الرجوع للأعلى */}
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
  container: {
    flex: 1,
    backgroundColor: "#FAFAFA",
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

  // زر الرجوع للأعلى
  scrollTopButton: {
    position: "absolute",
    bottom: 95, // فوق الـ tab bar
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
