// components/OfflineIndicator.tsx
import { language } from "@/types/category";
import React from "react";
import { Text } from "react-native";
import Animated, { ZoomIn, ZoomOut } from "react-native-reanimated";

interface OfflineIndicatorProps {
  isVisible: boolean;
  lang: language;
}

const OfflineIndicator = React.memo(
  ({ isVisible, lang }: OfflineIndicatorProps) => {
    if (!isVisible) return null;

    return (
      <Animated.View
        className="bg-red-500 px-4 py-2"
        entering={ZoomIn.duration(300)}
        exiting={ZoomOut.duration(300)}
      >
        <Text className="text-white text-center text-sm">
          {lang === "ar" ? "لا يوجد اتصال بالإنترنت" : "No internet connection"}
        </Text>
      </Animated.View>
    );
  }
);

OfflineIndicator.displayName = "OfflineIndicator";

export default OfflineIndicator;
