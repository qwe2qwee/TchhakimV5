// screens/ChatRoom/components/InputToolbar.tsx
import React from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { SendButton } from "./SendButton";
import { VoiceButton } from "./VoiceButton";

interface InputToolbarProps {
  input: string;
  isVoiceRecording: boolean;
  hasRecordingPermission: boolean;
  isLoading: boolean;
  isComponentMounted: boolean;
  onInputChange: (text: string) => void;
  onSend: () => void;
  onStartRecording: () => void;
  onStopRecording: () => void;
}

export const InputToolbar = React.memo(
  ({
    input,
    isVoiceRecording,
    hasRecordingPermission,
    isLoading,
    isComponentMounted,
    onInputChange,
    onSend,
    onStartRecording,
    onStopRecording,
  }: InputToolbarProps) => {
    return (
      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          <TextInput
            placeholder="اكتب رسالة..."
            placeholderTextColor="#707070"
            value={input}
            onChangeText={onInputChange}
            style={styles.input}
            multiline
            maxLength={1000}
            textAlignVertical="center"
          />

          <VoiceButton
            isRecording={isVoiceRecording}
            hasPermission={hasRecordingPermission}
            onStart={onStartRecording}
            onStop={onStopRecording}
            isComponentMounted={isComponentMounted}
          />

          <SendButton
            input={input}
            isLoading={isLoading}
            isComponentMounted={isComponentMounted}
            onSend={onSend}
          />
        </View>
      </View>
    );
  }
);
const styles = StyleSheet.create({
  inputContainer: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: "#FAFAFA",
    borderRadius: 25,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#000000",
    maxHeight: 100,
    minHeight: 40,
    textAlignVertical: "center",
    paddingVertical: 8,
  },
});
