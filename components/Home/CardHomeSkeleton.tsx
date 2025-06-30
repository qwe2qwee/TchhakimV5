import React, { useEffect, useRef } from "react";
import { Animated, View } from "react-native";

const CardHomeSkeleton = () => {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const pulse = () => {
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
      ]).start(() => pulse());
    };
    pulse();
  }, [opacity]);

  return (
    <View className="bg-white rounded-2xl mx-3 mb-5 overflow-hidden border border-gray-50">
      {/* Header */}
      <View className="flex-row items-center p-4">
        <Animated.View
          style={[
            { opacity },
            {
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: "#e5e7eb",
              marginRight: 10,
            },
          ]}
        />
        <View className="flex-1">
          <Animated.View
            style={[
              { opacity },
              {
                height: 14,
                backgroundColor: "#e5e7eb",
                borderRadius: 4,
                width: "60%",
                marginBottom: 5,
              },
            ]}
          />
          <Animated.View
            style={[
              { opacity },
              {
                height: 10,
                backgroundColor: "#e5e7eb",
                borderRadius: 4,
                width: "40%",
              },
            ]}
          />
        </View>
      </View>

      {/* Images */}
      <View className="px-5 pb-4 flex-row gap-2">
        <Animated.View
          style={[
            { opacity },
            {
              height: 170,
              flex: 1,
              borderRadius: 12,
              backgroundColor: "#e5e7eb",
            },
          ]}
        />
        <Animated.View
          style={[
            { opacity },
            {
              height: 170,
              flex: 1,
              borderRadius: 12,
              backgroundColor: "#e5e7eb",
            },
          ]}
        />
      </View>

      {/* Bottom section */}
      <View className="px-5 pb-5">
        <Animated.View
          style={[
            { opacity },
            {
              height: 18,
              backgroundColor: "#e5e7eb",
              borderRadius: 6,
              width: "30%",
              marginBottom: 12,
            },
          ]}
        />
        <View className="flex-row justify-between gap-2">
          <Animated.View
            style={[
              { opacity },
              {
                height: 32,
                borderRadius: 8,
                backgroundColor: "#e5e7eb",
                flex: 1,
              },
            ]}
          />
          <Animated.View
            style={[
              { opacity },
              {
                height: 32,
                borderRadius: 8,
                backgroundColor: "#e5e7eb",
                flex: 1,
              },
            ]}
          />
          <Animated.View
            style={[
              { opacity },
              {
                height: 32,
                borderRadius: 8,
                backgroundColor: "#e5e7eb",
                flex: 1,
              },
            ]}
          />
        </View>
      </View>
    </View>
  );
};

export default React.memo(CardHomeSkeleton);
