import React, { useCallback, useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

interface ProgressBarProps {
  percentage: number;
  height?: number;
  showPercentage?: boolean;
  title?: string;
  animated?: boolean;
  onProgressComplete?: () => void;
}

const ProgressText = React.memo(
  ({
    title,
    percentage,
    showPercentage,
  }: {
    title: string;
    percentage: number;
    showPercentage: boolean;
  }) => (
    <View style={styles.headerContainer}>
      <Text style={styles.titleText}>{title}</Text>
      {showPercentage && (
        <Text style={styles.percentageText}>{Math.round(percentage)}%</Text>
      )}
    </View>
  )
);

export const ProgressBar: React.FC<ProgressBarProps> = ({
  percentage,
  height = 8,
  showPercentage = true,
  title = "Account Setup",
  animated = true,
  onProgressComplete,
}) => {
  const progressWidth = useSharedValue(0);

  // لون التقدم حسب النسبة، محمي بـ useMemo
  const progressColor = useMemo(() => {
    if (percentage < 25) return "#ef4444"; // أحمر
    if (percentage < 50) return "#f97316"; // برتقالي
    if (percentage < 75) return "#eab308"; // أصفر
    return "#22c55e"; // أخضر
  }, [percentage]);

  const containerStyle = useMemo(
    () => [styles.progressContainer, { height }],
    [height]
  );

  const progressStyle = useMemo(
    () => ({
      flex: 1,
      backgroundColor: progressColor,
      borderRadius: height / 2,
    }),
    [progressColor, height]
  );

  // callback عند اكتمال التقدم
  const handleProgressComplete = useCallback(() => {
    if (onProgressComplete) onProgressComplete();
  }, [onProgressComplete]);

  React.useEffect(() => {
    if (animated) {
      progressWidth.value = withSpring(
        percentage,
        {
          damping: 15,
          stiffness: 150,
        },
        (finished) => {
          if (finished && percentage >= 100) {
            runOnJS(handleProgressComplete)();
          }
        }
      );
    } else {
      progressWidth.value = percentage;
      if (percentage >= 100) {
        handleProgressComplete();
      }
    }
  }, [percentage, animated, handleProgressComplete]);

  const animatedProgressStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%`,
  }));

  return (
    <View style={styles.container}>
      <ProgressText
        title={title}
        percentage={percentage}
        showPercentage={showPercentage}
      />
      <View style={containerStyle}>
        <Animated.View style={[progressStyle, animatedProgressStyle]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  titleText: {
    color: "#6B7280",
    fontSize: 14,
    fontWeight: "500",
  },
  percentageText: {
    color: "#6B7280",
    fontSize: 14,
    fontWeight: "500",
  },
  progressContainer: {
    backgroundColor: "#E5E7EB",
    borderRadius: 9999,
    overflow: "hidden",
  },
});
