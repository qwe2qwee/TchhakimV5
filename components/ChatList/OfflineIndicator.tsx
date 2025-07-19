// components/OfflineIndicator.tsx
import { translationNoInterNet } from "@/constants/langs/HomeLang";
import { language } from "@/types/category";
import React, { useEffect, useState } from "react";
import { Text } from "react-native";
import Animated, { ZoomIn, ZoomOut } from "react-native-reanimated";

interface OfflineIndicatorProps {
  isVisible: boolean;
  lang: language;
  autoHideDelay?: number; // المدة قبل الاختفاء بالميلي ثانية
}

const OfflineIndicator = React.memo(
  ({ isVisible, lang, autoHideDelay = 4000 }: OfflineIndicatorProps) => {
    const [internalVisible, setInternalVisible] = useState(false);

    useEffect(() => {
      if (isVisible) {
        setInternalVisible(true);
        // إخفاء المؤشر بعد المدة المحددة
        const timeout = setTimeout(() => {
          setInternalVisible(false);
        }, autoHideDelay);

        return () => clearTimeout(timeout);
      } else {
        setInternalVisible(false);
      }
    }, [isVisible, autoHideDelay]);

    if (!internalVisible) return null;

    return (
      <Animated.View
        className="bg-red-500 px-4 py-2"
        entering={ZoomIn.duration(300)}
        exiting={ZoomOut.duration(300)}
      >
        <Text className="text-white text-center text-sm">
          {translationNoInterNet[lang].noInternet}
        </Text>
      </Animated.View>
    );
  }
);

OfflineIndicator.displayName = "OfflineIndicator";

export default OfflineIndicator;
