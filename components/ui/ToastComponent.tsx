// ToastComponent.tsx
import { useEffect, useRef } from "react";
import { Animated, Platform, Text, TouchableOpacity } from "react-native";

export const ToastComponent = ({
  message,
  type,
  visible,
  onHide,
}: {
  message: string;
  type: "success" | "error" | "info";
  visible: boolean;
  onHide: () => void;
}) => {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const slideAnim = useRef(new Animated.Value(-100)).current; // يبدأ من فوق الشاشة

  useEffect(() => {
    if (visible) {
      // إلغاء أي تايمر سابق
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      // تأثير الانزلاق من الأعلى
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();

      // إخفاء تلقائي بعد 3 ثواني
      timerRef.current = setTimeout(() => {
        handleHide();
      }, 3000);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [visible]);

  const handleHide = () => {
    // إلغاء التايمر إذا كان المستخدم أغلق يدوياً
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    // تأثير الانزلاق إلى الأعلى
    Animated.timing(slideAnim, {
      toValue: -100,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      onHide();
    });
  };

  const getBackgroundColor = () => {
    switch (type) {
      case "success":
        return "#4CAF50";
      case "error":
        return "#F44336";
      case "info":
        return "#2196F3";
      default:
        return "#4CAF50";
    }
  };

  if (!visible) return null;

  return (
    <Animated.View
      style={{
        position: "absolute",
        top: Platform.OS === "ios" ? 60 : 40,
        left: 20,
        right: 20,
        zIndex: 1000,
        elevation: 1000,
        transform: [
          {
            translateY: slideAnim,
          },
        ],
      }}
    >
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={handleHide}
        style={{
          backgroundColor: getBackgroundColor(),
          padding: 16,
          borderRadius: 8,
        }}
      >
        <Text
          style={{
            color: "white",
            fontSize: 16,
            textAlign: "center",
            fontWeight: "500",
          }}
        >
          {message}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
};
