// screens/ChatRoom/components/SendButton.tsx
import { Ionicons } from "@expo/vector-icons";
import React, { useMemo } from "react";
import { StyleSheet, TouchableOpacity } from "react-native";

interface SendButtonProps {
  input: string;
  isLoading: boolean;
  isComponentMounted: boolean;
  onSend: () => void;
}

export const SendButton = React.memo(
  ({ input, isLoading, isComponentMounted, onSend }: SendButtonProps) => {
    const isDisabled = useMemo(() => {
      return !input.trim() || isLoading || !isComponentMounted;
    }, [input, isLoading, isComponentMounted]);

    return (
      <TouchableOpacity
        onPress={onSend}
        disabled={isDisabled}
        style={[styles.sendButton, isDisabled && styles.sendButtonDisabled]}
      >
        <Ionicons name="send" size={20} color={isDisabled ? "#999" : "#fff"} />
      </TouchableOpacity>
    );
  }
);

const styles = StyleSheet.create({
  sendButton: {
    marginLeft: 12,
    backgroundColor: "#FF6E4E",
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  sendButtonDisabled: {
    backgroundColor: "#E0E0E0",
    elevation: 0,
    shadowOpacity: 0,
  },
});
