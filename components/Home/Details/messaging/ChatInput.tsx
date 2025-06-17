import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { TextInput, TouchableOpacity, View } from "react-native";

interface ChatInputProps {
  value: string;
  onChange: (text: string) => void;
  onSend: () => void;
  disabled: boolean;
  language: string;
}

export default function ChatInput({
  value,
  onChange,
  onSend,
  disabled,
  language,
}: ChatInputProps) {
  return (
    <View className="p-4 border-t border-gray-200 bg-gray-50">
      <View className="flex-row items-center space-x-2">
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={
            language === "ar" ? "اكتب رسالتك..." : "Type your message..."
          }
          className="flex-1 bg-white border border-gray-300 rounded-full px-4 py-3 text-base"
          multiline
          maxLength={500}
          textAlignVertical="center"
        />
        <TouchableOpacity
          onPress={onSend}
          disabled={disabled}
          className={`p-3 rounded-full ${
            !disabled ? "bg-[#FF6E4E]" : "bg-gray-300"
          }`}
        >
          <Ionicons name="send" size={20} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
}
