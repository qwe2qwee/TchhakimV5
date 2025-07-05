import React, { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

interface Props {
  index: number;
  strength: number;
  levels: number;
  color: string;
  staggerDelay?: number;
}

export const StrengthBarItem: React.FC<Props> = ({
  index,
  strength,
  color,
  levels,
  staggerDelay = 100,
}) => {
  const animation = useSharedValue(0);

  useEffect(() => {
    const shouldFill = strength > index;
    const delay = shouldFill ? index * staggerDelay : 0;

    animation.value = withDelay(
      delay,
      withTiming(shouldFill ? 1 : 0, { duration: 300 })
    );
  }, [strength]);

  const animatedStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      animation.value,
      [0, 1],
      ["#e5e7eb", color]
    );
    return {
      backgroundColor,
      transform: [{ scaleY: animation.value }],
    };
  });

  return <Animated.View style={[styles.bar, animatedStyle]} />;
};

const styles = StyleSheet.create({
  bar: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    transformOrigin: "bottom",
    marginHorizontal: 2,
  },
});
