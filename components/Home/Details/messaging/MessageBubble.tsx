import { Message } from "@/types/product";
import React from "react";
import { Alert, Text, TouchableOpacity, View } from "react-native";

interface MessageBubbleProps {
  message: Message;
  isMyMessage: boolean;
  onEdit: () => void;
  onDelete: () => void;
  language: string;
}

export default function MessageBubble({
  message,
  isMyMessage,
  onEdit,
  onDelete,
  language,
}: MessageBubbleProps) {
  return (
    <View className={`mb-3 ${isMyMessage ? "items-end" : "items-start"}`}>
      <TouchableOpacity
        onLongPress={() => {
          if (isMyMessage) {
            Alert.alert(
              language === "ar" ? "خيارات الرسالة" : "Message Options",
              "",
              [
                { text: language === "ar" ? "تعديل" : "Edit", onPress: onEdit },
                {
                  text: language === "ar" ? "حذف" : "Delete",
                  style: "destructive",
                  onPress: onDelete,
                },
                {
                  text: language === "ar" ? "إلغاء" : "Cancel",
                  style: "cancel",
                },
              ]
            );
          }
        }}
      >
        <View
          className={`max-w-[80%] p-3 rounded-2xl ${
            isMyMessage
              ? "bg-[#FF6E4E] rounded-br-md"
              : "bg-gray-100 rounded-bl-md"
          }`}
        >
          <Text
            className={`text-base ${
              isMyMessage ? "text-white" : "text-gray-800"
            }`}
          >
            {message.message}
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}
