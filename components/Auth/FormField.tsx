// FormField.tsx - Enhanced with responsive design and dynamic styling
import { Eye, EyeOff } from "lucide-react-native";
import React, { useState } from "react";
import {
  Dimensions,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  FadeInDown,
  FadeOutUp,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

interface FormFieldProps extends TextInputProps {
  ref?: any;
  title: string;
  value: string;
  placeholder?: string;
  handleChangeText: (text: string) => void;
  error?: boolean;
  errorMessage?: string;
  otherStyles?: object;
  isPassword?: boolean;
  variant?: "default" | "outlined" | "filled";
  size?: "small" | "medium" | "large";
}

export const FormField: React.FC<FormFieldProps> = ({
  title,
  value,
  placeholder,
  handleChangeText,
  error = false,
  errorMessage,
  otherStyles = {},
  isPassword = false,
  variant = "default",
  size = "medium",
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  // Shared values for animations
  const focusAnimation = useSharedValue(0);
  const errorAnimation = useSharedValue(0);
  const labelAnimation = useSharedValue(0);

  // Dynamic sizing based on screen size
  const getDynamicSizes = () => {
    const isTablet = screenWidth > 768;
    const isSmallPhone = screenWidth < 375;

    const baseSizes = {
      small: {
        fontSize: isSmallPhone ? 14 : 15,
        padding: isSmallPhone ? 10 : 12,
        height: isSmallPhone ? 40 : 45,
        borderRadius: 8,
      },
      medium: {
        fontSize: isSmallPhone ? 15 : isTablet ? 18 : 16,
        padding: isSmallPhone ? 12 : isTablet ? 16 : 14,
        height: isSmallPhone ? 45 : isTablet ? 55 : 50,
        borderRadius: isTablet ? 14 : 12,
      },
      large: {
        fontSize: isSmallPhone ? 16 : isTablet ? 20 : 18,
        padding: isSmallPhone ? 14 : isTablet ? 20 : 16,
        height: isSmallPhone ? 50 : isTablet ? 65 : 60,
        borderRadius: isTablet ? 16 : 14,
      },
    };

    return baseSizes[size];
  };

  const sizes = getDynamicSizes();

  // Animated styles
  const animatedContainerStyle = useAnimatedStyle(() => {
    const borderColor = interpolateColor(
      error ? errorAnimation.value : focusAnimation.value,
      [0, 1],
      error ? ["#ef4444", "#dc2626"] : ["#e5e7eb", "#FF6E4E"]
    );

    const shadowOpacity = interpolate(focusAnimation.value, [0, 1], [0, 0.1]);

    const elevation = interpolate(focusAnimation.value, [0, 1], [0, 4]);

    return {
      borderColor,
      shadowOpacity,
      elevation,
      transform: [
        {
          scale: withSpring(isFocused ? 1.01 : 1, {
            damping: 15,
            stiffness: 200,
          }),
        },
      ],
    };
  });

  const animatedLabelStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      labelAnimation.value,
      [0, 1],
      [0, -sizes.height * 0.5]
    );

    const scale = interpolate(labelAnimation.value, [0, 1], [1, 0.85]);

    const color = interpolateColor(
      error ? errorAnimation.value : focusAnimation.value,
      [0, 1],
      error ? ["#ef4444", "#dc2626"] : ["#6b7280", "#FF6E4E"]
    );

    return {
      transform: [{ translateY }, { scale }],
      color,
    };
  });

  // Update animations
  React.useEffect(() => {
    focusAnimation.value = withTiming(isFocused ? 1 : 0, { duration: 200 });
    labelAnimation.value = withTiming(isFocused || value.length > 0 ? 1 : 0, {
      duration: 200,
    });
  }, [isFocused, value]);

  React.useEffect(() => {
    errorAnimation.value = withSpring(error ? 1 : 0, {
      damping: 15,
      stiffness: 200,
    });
  }, [error]);

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  // Dynamic styles based on variant
  const getVariantStyles = () => {
    switch (variant) {
      case "outlined":
        return {
          backgroundColor: "transparent",
          borderWidth: 2,
        };
      case "filled":
        return {
          backgroundColor: "#f9fafb",
          borderWidth: 0,
          borderBottomWidth: 2,
          borderRadius: 0,
          borderTopLeftRadius: sizes.borderRadius,
          borderTopRightRadius: sizes.borderRadius,
        };
      default:
        return {
          backgroundColor: "#ffffff",
          borderWidth: 1.5,
        };
    }
  };

  const variantStyles = getVariantStyles();

  return (
    <View style={[styles.container, otherStyles]}>
      {/* Floating Label */}
      <Animated.Text
        style={[
          styles.label,
          {
            fontSize: sizes.fontSize * 0.9,
            left: sizes.padding,
          },
          animatedLabelStyle,
        ]}
      >
        {placeholder}
      </Animated.Text>

      <View style={styles.inputContainer}>
        <Animated.View
          style={[
            styles.inputWrapper,
            {
              height: sizes.height,
              borderRadius: sizes.borderRadius,
              paddingHorizontal: sizes.padding,
              ...variantStyles,
            },
            animatedContainerStyle,
          ]}
        >
          <TextInput
            style={[
              styles.textInput,
              {
                fontSize: sizes.fontSize,
                paddingRight: isPassword ? 40 : 0,
              },
            ]}
            value={value}
            onChangeText={handleChangeText}
            onFocus={handleFocus}
            onBlur={handleBlur}
            secureTextEntry={isPassword && !showPassword}
            multiline={false}
            {...props}
          />
        </Animated.View>

        {/* Password toggle button */}
        {isPassword && (
          <Animated.View
            style={[
              styles.passwordToggle,
              {
                right: sizes.padding,
                top: sizes.height / 2 - 10,
              },
            ]}
            entering={FadeInDown.duration(200)}
          >
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              style={styles.passwordButton}
              activeOpacity={0.7}
            >
              {showPassword ? (
                <EyeOff size={20} color={error ? "#ef4444" : "#6b7280"} />
              ) : (
                <Eye size={20} color={error ? "#ef4444" : "#6b7280"} />
              )}
            </TouchableOpacity>
          </Animated.View>
        )}
      </View>

      {/* Error message */}
      {error && errorMessage && (
        <Animated.View
          entering={FadeInDown.duration(300).springify()}
          exiting={FadeOutUp.duration(200)}
          style={styles.errorContainer}
        >
          <Text style={[styles.errorText, { fontSize: sizes.fontSize * 0.8 }]}>
            {errorMessage}
          </Text>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 14,
  },
  label: {
    position: "absolute",
    left: 0,
    top: 0,
    zIndex: 1,
    backgroundColor: "#ffffff",
    paddingHorizontal: 4,
    fontWeight: "500",
  },
  inputContainer: {
    position: "relative",
    marginTop: 8,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowRadius: 4,
    ...Platform.select({
      android: {
        elevation: 0,
      },
    }),
  },
  textInput: {
    flex: 1,
    color: "#111827",
    fontWeight: "500",
    includeFontPadding: false,
    textAlignVertical: "center",
  },
  passwordToggle: {
    position: "absolute",
    zIndex: 2,
  },
  passwordButton: {
    padding: 4,
  },
  errorContainer: {
    marginTop: 4,
    paddingLeft: 4,
  },
  errorText: {
    color: "#ef4444",
    fontWeight: "400",
  },
});
