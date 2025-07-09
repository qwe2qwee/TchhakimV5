// components/ChatSkeleton.jsx
import React from "react";
import { View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

const ChatSkeleton = React.memo(() => {
  const opacity = useSharedValue(0.3);

  React.useEffect(() => {
    opacity.value = withRepeat(withTiming(1, { duration: 1000 }), -1, true);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={animatedStyle}
      className="flex-row items-center p-4 border-b border-gray-100 bg-white"
    >
      <View className="w-12 h-12 rounded-full bg-gray-200 mr-3" />
      <View className="flex-1">
        <View className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
        <View className="h-3 bg-gray-200 rounded w-1/2" />
      </View>
      <View className="items-end">
        <View className="h-3 bg-gray-200 rounded w-12 mb-1" />
      </View>
    </Animated.View>
  );
});

ChatSkeleton.displayName = "ChatSkeleton";

export default ChatSkeleton;
