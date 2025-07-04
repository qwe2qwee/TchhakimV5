import React from "react";
import { Text, View } from "react-native";
import Animated, {
  FadeInUp,
  FadeOutDown,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

interface PasswordStrengthIndicatorProps {
  password: string;
  lang: string;
}

export const PasswordStrengthIndicator: React.FC<
  PasswordStrengthIndicatorProps
> = ({ password, lang }) => {
  const getPasswordStrength = (password: string) => {
    if (password.length === 0) return 0;

    const checks = [
      password.length >= 8, // الحد الأدنى للطول
      /[a-z]/.test(password), // يحتوي حرف صغير
      /[A-Z]/.test(password), // يحتوي حرف كبير
      /\d/.test(password), // يحتوي رقم
      /[@$!%*?&]/.test(password), // يحتوي رمز خاص
      /^[A-Za-z\d@$!%*?&]+$/.test(password), // لا يحتوي أحرف غير مسموحة
    ];

    const strength = checks.filter(Boolean).length;
    return Math.min(strength, 4);
  };

  const strength = getPasswordStrength(password);
  const strengthColors = ["#ef4444", "#f97316", "#eab308", "#22c55e"];
  const strengthLabels = ["Weak", "Fair", "Good", "Strong"];

  // إنشاء shared values - يجب استدعاؤها دائماً بنفس الترتيب
  const animation1 = useSharedValue(0);
  const animation2 = useSharedValue(0);
  const animation3 = useSharedValue(0);
  const animation4 = useSharedValue(0);

  const animations = [animation1, animation2, animation3, animation4];

  // إنشاء animated styles - يجب استدعاؤها دائماً بنفس الترتيب
  const animatedStyle1 = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      animation1.value,
      [0, 1],
      ["#e5e7eb", strength > 0 ? strengthColors[strength - 1] : "#e5e7eb"]
    );
    return {
      backgroundColor,
      transform: [{ scaleY: withTiming(animation1.value, { duration: 300 }) }],
    };
  });

  const animatedStyle2 = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      animation2.value,
      [0, 1],
      ["#e5e7eb", strength > 0 ? strengthColors[strength - 1] : "#e5e7eb"]
    );
    return {
      backgroundColor,
      transform: [{ scaleY: withTiming(animation2.value, { duration: 300 }) }],
    };
  });

  const animatedStyle3 = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      animation3.value,
      [0, 1],
      ["#e5e7eb", strength > 0 ? strengthColors[strength - 1] : "#e5e7eb"]
    );
    return {
      backgroundColor,
      transform: [{ scaleY: withTiming(animation3.value, { duration: 300 }) }],
    };
  });

  const animatedStyle4 = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      animation4.value,
      [0, 1],
      ["#e5e7eb", strength > 0 ? strengthColors[strength - 1] : "#e5e7eb"]
    );
    return {
      backgroundColor,
      transform: [{ scaleY: withTiming(animation4.value, { duration: 300 }) }],
    };
  });

  const animatedStyles = [
    animatedStyle1,
    animatedStyle2,
    animatedStyle3,
    animatedStyle4,
  ];

  // تحديث الأنيميشن عند تغيير قوة كلمة المرور
  React.useEffect(() => {
    animations.forEach((animation, index) => {
      const shouldFill = strength > index;
      const delay = shouldFill ? index * 100 : 0;

      animation.value = withDelay(
        delay,
        withTiming(shouldFill ? 1 : 0, { duration: 300 })
      );
    });
  }, [strength]);

  // الآن يمكن إرجاع null بأمان بعد أن تم استدعاء جميع الهوكس
  if (password.length === 0) return null;

  return (
    <View className="mb-4">
      <Text className="text-gray-600 text-xs mb-2 font-medium">
        Password Strength
      </Text>

      <View className="flex-row space-x-1">
        {animations.map((animation, index) => (
          <Animated.View
            key={index}
            className="flex-1 rounded-full"
            style={[
              {
                height: 6,
                transformOrigin: "bottom",
              },
              animatedStyles[index],
            ]}
          />
        ))}
      </View>

      {strength > 0 && (
        <Animated.View
          entering={FadeInUp.duration(200)}
          exiting={FadeOutDown.duration(200)}
        >
          <Text
            className="mt-2 text-xs font-medium"
            style={{
              color: strengthColors[strength - 1],
            }}
          >
            {strengthLabels[strength - 1]}
          </Text>
        </Animated.View>
      )}
    </View>
  );
};
