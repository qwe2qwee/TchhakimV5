import { useEffect, useRef } from "react";
import { Animated, View } from "react-native";

// Image Skeleton Component
type ImageSkeletonProps = {
  size: number;
  marginLeft?: number;
};

export const ImageSkeleton = ({ size, marginLeft }: ImageSkeletonProps) => {
  const shimmerAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const startShimmer = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(shimmerAnimation, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: false,
          }),
          Animated.timing(shimmerAnimation, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: false,
          }),
        ])
      ).start();
    };

    startShimmer();
  }, [shimmerAnimation]);

  const shimmerColor = shimmerAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ["#f0f0f0", "#e0e0e0"],
  });

  return (
    <Animated.View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        marginLeft: marginLeft,
        backgroundColor: shimmerColor,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Shimmer overlay */}
      <Animated.View
        style={{
          position: "absolute",
          top: 0,
          left: -size,
          width: size,
          height: size,
          backgroundColor: "rgba(255, 255, 255, 0.6)",
          transform: [
            {
              translateX: shimmerAnimation.interpolate({
                inputRange: [0, 1],
                outputRange: [0, size * 2],
              }),
            },
          ],
        }}
      />

      {/* Profile icon placeholder */}
      <View
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: [
            { translateX: -size * 0.15 },
            { translateY: -size * 0.15 },
          ],
        }}
      >
        <View
          style={{
            width: size * 0.3,
            height: size * 0.3,
            borderRadius: size * 0.15,
            backgroundColor: "#d0d0d0",
          }}
        />
      </View>
    </Animated.View>
  );
};
