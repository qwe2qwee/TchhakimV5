// screens/ChatRoom/components/VoiceButton.tsx
import { Ionicons } from "@expo/vector-icons";
import React, { useRef } from "react";
import {
  Keyboard,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from "react-native";
import Toast from "react-native-toast-message";

interface VoiceButtonProps {
  isRecording: boolean;
  hasPermission: boolean;
  onStart: () => void;
  onStop: () => void;
  isComponentMounted: boolean;
}

export const VoiceButton = ({
  isRecording,
  hasPermission,
  onStart,
  onStop,
  isComponentMounted,
}: VoiceButtonProps) => {
  const pressStartTime = useRef(0);
  const isActive = useRef(false);

  return (
    <TouchableOpacity
      onPressIn={() => {
        if (!isComponentMounted || !hasPermission || isActive.current) return;

        isActive.current = true;
        pressStartTime.current = Date.now();
        Keyboard.dismiss(); // ⌨️ إغلاق الكيبورد
        onStart();
      }}
      onPressOut={async () => {
        if (!isComponentMounted || !isActive.current) return;

        const duration = (Date.now() - pressStartTime.current) / 1000;
        await onStop();
        isActive.current = false;

        if (duration < 0.5) {
          Toast.show({
            type: "error",
            text1: "⏱️ التسجيل قصير جدًا",
            position: "top",
          });
        }
      }}
      style={[styles.voiceButton, isRecording && styles.recordingButton]}
      disabled={!hasPermission}
    >
      <Ionicons name={isRecording ? "stop" : "mic"} size={24} color="#fff" />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  voiceButton: {
    marginLeft: 8,
    backgroundColor: "#4CAF50",
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
  } as ViewStyle,
  recordingButton: {
    backgroundColor: "#D32F2F",
  } as ViewStyle,
});
