import React, { useEffect, useRef } from "react";
import { Animated, View } from "react-native";

const ChatSkeleton = React.memo(() => {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    let isMounted = true;

    const pulse = () => {
      if (!isMounted) return;
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ]).start(() => {
        if (isMounted) pulse();
      });
    };

    pulse();

    return () => {
      isMounted = false;
    };
  }, [opacity]);

  return (
    <View className="flex-row items-center p-4 border-b border-gray-100">
      <Animated.View
        style={[
          { opacity },
          {
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: "#e5e7eb",
            marginRight: 12,
          },
        ]}
      />
      <View className="flex-1">
        <Animated.View
          style={[
            { opacity },
            {
              height: 16,
              backgroundColor: "#e5e7eb",
              borderRadius: 4,
              width: "75%",
              marginBottom: 8,
            },
          ]}
        />
        <Animated.View
          style={[
            { opacity },
            {
              height: 12,
              backgroundColor: "#e5e7eb",
              borderRadius: 4,
              width: "50%",
            },
          ]}
        />
      </View>
      <View className="items-end">
        <Animated.View
          style={[
            { opacity },
            {
              height: 12,
              backgroundColor: "#e5e7eb",
              borderRadius: 4,
              width: 48,
              marginBottom: 4,
            },
          ]}
        />
      </View>
    </View>
  );
});

ChatSkeleton.displayName = "ChatSkeleton";

export default ChatSkeleton;
