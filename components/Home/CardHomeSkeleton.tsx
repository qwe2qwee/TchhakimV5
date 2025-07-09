import React, { memo, useEffect, useMemo, useRef } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Extrapolate,
  interpolate,
  runOnUI,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

interface SkeletonProps {
  visible?: boolean; // للتحكم في عرض الـ skeleton
  animationSpeed?: number; // سرعة الأنيميشن
}

const CardHomeSkeleton = memo<SkeletonProps>(
  ({ visible = true, animationSpeed = 800 }) => {
    const progress = useSharedValue(0);
    const animationRef = useRef<boolean>(true);

    // حفظ الـ styles لتجنب إعادة إنشائها
    const staticStyles = useMemo(
      () => ({
        avatar: {
          width: 40,
          height: 40,
          borderRadius: 20,
          marginRight: 10,
        },
        titleLine: {
          height: 14,
          borderRadius: 4,
          marginBottom: 5,
        },
        subtitleLine: {
          height: 10,
          borderRadius: 4,
        },
        imageBlock: {
          height: 170,
          flex: 1,
          borderRadius: 12,
        },
        priceBlock: {
          height: 18,
          borderRadius: 6,
          marginBottom: 12,
        },
        actionButton: {
          height: 32,
          borderRadius: 8,
          flex: 1,
        },
      }),
      []
    );

    // أنيميشن محسن باستخدام interpolate لتحسين الأداء
    const animatedStyle = useAnimatedStyle(() => {
      const opacity = interpolate(
        progress.value,
        [0, 0.5, 1],
        [0.3, 1, 0.3],
        Extrapolate.CLAMP
      );

      return { opacity };
    });

    useEffect(() => {
      if (!visible) return;

      // بدء الأنيميشن المحسن
      progress.value = withRepeat(
        withTiming(1, { duration: animationSpeed }),
        -1,
        false
      );

      return () => {
        animationRef.current = false;
        // إيقاف الأنيميشن عند unmount
        runOnUI(() => {
          "worklet";
          progress.value = 0;
        })();
      };
    }, [visible, animationSpeed]);

    // لا تعرض شيء إذا كان غير مرئي
    if (!visible) return null;

    return (
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Animated.View
            style={[
              animatedStyle,
              staticStyles.avatar,
              styles.skeletonBackground,
            ]}
          />
          <View style={styles.headerContent}>
            <Animated.View
              style={[
                animatedStyle,
                staticStyles.titleLine,
                styles.titleLineWidth,
                styles.skeletonBackground,
              ]}
            />
            <Animated.View
              style={[
                animatedStyle,
                staticStyles.subtitleLine,
                styles.subtitleLineWidth,
                styles.skeletonBackground,
              ]}
            />
          </View>
        </View>

        {/* Images */}
        <View style={styles.imagesContainer}>
          <Animated.View
            style={[
              animatedStyle,
              staticStyles.imageBlock,
              styles.skeletonBackground,
            ]}
          />
          <Animated.View
            style={[
              animatedStyle,
              staticStyles.imageBlock,
              styles.skeletonBackground,
            ]}
          />
        </View>

        {/* Bottom section */}
        <View style={styles.bottomSection}>
          <Animated.View
            style={[
              animatedStyle,
              staticStyles.priceBlock,
              styles.priceBlockWidth,
              styles.skeletonBackground,
            ]}
          />
          <View style={styles.actionsContainer}>
            <Animated.View
              style={[
                animatedStyle,
                staticStyles.actionButton,
                styles.skeletonBackground,
              ]}
            />
            <Animated.View
              style={[
                animatedStyle,
                staticStyles.actionButton,
                styles.skeletonBackground,
              ]}
            />
            <Animated.View
              style={[
                animatedStyle,
                staticStyles.actionButton,
                styles.skeletonBackground,
              ]}
            />
          </View>
        </View>
      </View>
    );
  }
);

// StyleSheet للأداء الأفضل
const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    borderRadius: 16,
    marginHorizontal: 12,
    marginBottom: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#f9fafb",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  headerContent: {
    flex: 1,
  },
  imagesContainer: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    flexDirection: "row",
    gap: 8,
  },
  bottomSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  actionsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  skeletonBackground: {
    backgroundColor: "#e5e7eb",
  },
  // إضافة styles للعرض المئوي
  titleLineWidth: {
    width: "60%",
  },
  subtitleLineWidth: {
    width: "40%",
  },
  priceBlockWidth: {
    width: "30%",
  },
});

CardHomeSkeleton.displayName = "CardHomeSkeleton";

export default CardHomeSkeleton;
