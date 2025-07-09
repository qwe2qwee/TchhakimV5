import { useEffect } from "react";
import { Platform, Text, View } from "react-native";

export const ToastComponent = ({
  message,
  type,
  visible,
  onHide,
}: {
  message: string;
  type: "success" | "error";
  visible: boolean;
  onHide: () => void;
}) => {
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(onHide, 3000);
      return () => clearTimeout(timer);
    }
  }, [visible, onHide]);

  if (!visible) return null;

  return (
    <View
      style={{
        position: "absolute",
        top: Platform.OS === "ios" ? 60 : 40,
        left: 20,
        right: 20,
        backgroundColor: type === "success" ? "#4CAF50" : "#F44336",
        padding: 16,
        borderRadius: 8,
        zIndex: 1000,
        elevation: 1000,
      }}
    >
      <Text style={{ color: "white", fontSize: 16, textAlign: "center" }}>
        {message}
      </Text>
    </View>
  );
};
