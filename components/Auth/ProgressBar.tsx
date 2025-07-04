// ProgressBar.tsx - نسخة محدثة مع Reanimated
import React from "react";
import { Text, View } from "react-native";
import Animated, {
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
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  percentage,
  height = 8,
  showPercentage = true,
  title = "Account Setup",
  animated = true,
}) => {
  // استخدام useSharedValue للأنيميشن
  const progressWidth = useSharedValue(0);

  // تحديث عرض شريط التقدم عند تغيير النسبة المئوية
  React.useEffect(() => {
    if (animated) {
      progressWidth.value = withSpring(percentage, {
        damping: 15,
        stiffness: 150,
      });
    } else {
      progressWidth.value = percentage;
    }
  }, [percentage, animated]);

  // الأنيميشن للشريط
  const animatedProgressStyle = useAnimatedStyle(() => {
    return {
      width: `${progressWidth.value}%`,
    };
  });

  // لون الشريط حسب النسبة المئوية
  const getProgressColor = (percent: number) => {
    if (percent < 25) return "#ef4444"; // أحمر
    if (percent < 50) return "#f97316"; // برتقالي
    if (percent < 75) return "#eab308"; // أصفر
    return "#22c55e"; // أخضر
  };

  const progressColor = getProgressColor(percentage);

  return (
    <View className="mb-6">
      {/* العنوان والنسبة المئوية */}
      <View className="flex-row justify-between items-center mb-3">
        <Text className="text-gray-600 text-sm font-medium">{title}</Text>
        {showPercentage && (
          <Text className="text-gray-600 text-sm font-medium">
            {Math.round(percentage)}%
          </Text>
        )}
      </View>

      {/* شريط التقدم */}
      <View
        className="bg-gray-200 rounded-full overflow-hidden"
        style={{ height }}
      >
        <Animated.View
          style={[
            {
              height: "100%",
              backgroundColor: progressColor,
              borderRadius: height / 2,
            },
            animatedProgressStyle,
          ]}
        />
      </View>
    </View>
  );
};
