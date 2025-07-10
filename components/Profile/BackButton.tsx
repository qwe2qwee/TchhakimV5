import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  Animated,
  GestureResponderEvent,
  Platform,
  Pressable,
  PressableStateCallbackType,
  StyleProp,
  StyleSheet,
  TextStyle,
  ViewStyle,
} from "react-native";

type BackButtonProps = {
  onPress: (event: GestureResponderEvent) => void;
  direction?: "left" | "right";
  size?: number;
  color?: string;
  backgroundColor?: string;
  style?: StyleProp<ViewStyle>;
  iconStyle?: StyleProp<TextStyle>;
  disabled?: boolean;
  shadowEnabled?: boolean;
};

const BackButton: React.FC<BackButtonProps> = ({
  onPress,
  direction = "left",
  size = 24,
  color = "#FF6E4E",
  backgroundColor = "#FFFFFF",
  style = {},
  iconStyle = {},
  disabled = false,
  shadowEnabled = false,
}) => {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  const translateAnim = React.useRef(new Animated.Value(0)).current;

  const getIconName = (): keyof typeof Ionicons.glyphMap => {
    if (Platform.OS === "ios") {
      return direction === "left"
        ? "chevron-back-outline"
        : "chevron-forward-outline";
    } else {
      return direction === "left"
        ? "arrow-back-outline"
        : "arrow-forward-outline";
    }
  };

  const handlePressIn = () => {
    if (disabled) return;

    const moveDirection = direction === "left" ? -3 : 3;

    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(translateAnim, {
        toValue: moveDirection,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePressOut = () => {
    if (disabled) return;

    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(translateAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const dynamicStyles = StyleSheet.create({
    container: {
      alignSelf: direction === "left" ? "flex-start" : "flex-end",
      width: "auto",
    } as ViewStyle,
    button: {
      backgroundColor: backgroundColor,
      padding: 8,
      borderRadius: 8,
      alignItems: "center",
      justifyContent: "center",
      minWidth: 40,
      minHeight: 40,
      opacity: disabled ? 0.5 : 1,
    } as ViewStyle,
  });

  const pressableStyle: (
    state: PressableStateCallbackType
  ) => StyleProp<ViewStyle> = ({ pressed }) => [
    dynamicStyles.container,
    { opacity: pressed ? 0.8 : 1 },
  ];

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      style={pressableStyle}
    >
      <Animated.View
        style={[
          dynamicStyles.button,
          style,
          {
            transform: [{ scale: scaleAnim }, { translateX: translateAnim }],
          },
        ]}
      >
        <Ionicons
          name={getIconName()}
          size={size}
          color={color}
          style={iconStyle}
        />
      </Animated.View>
    </Pressable>
  );
};

export default BackButton;
