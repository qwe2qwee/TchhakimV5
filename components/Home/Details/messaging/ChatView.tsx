import { useChatStore } from "@/stores/useChatStore";
import { Message } from "@/types/product";
import React, { useEffect, useRef } from "react";
import { ScrollView, Text, View } from "react-native";
import MessageBubble from "./MessageBubble";

interface ChatViewProps {
  messages: Message[];
  userId: string;
  updateMessage: (id: string, oldMessage: string) => void;
  deleteMessage: (id: string) => void;
  language: string;
  productOwnerId: string; // Add this prop
}

export default function ChatView({
  messages,
  userId,
  updateMessage,
  deleteMessage,
  language,
  productOwnerId, // Add this prop
}: ChatViewProps) {
  const scrollViewRef = useRef<ScrollView>(null);
  const { setScrollFunction } = useChatStore();

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    const scrollToBottom = () => {
      if (messages.length > 0) {
        setTimeout(() => {
          scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);
      }
    };

    // Register scroll function in Zustand
    setScrollFunction(scrollToBottom);

    // Initial scroll
    scrollToBottom();

    // Cleanup on unmount
    return () => setScrollFunction(() => {});
  }, [messages.length]);

  return (
    <View className="flex-1">
      {messages.length === 0 ? (
        <View className="flex-1 justify-center items-center py-8">
          <Text className="text-gray-500 text-center">
            {language === "ar"
              ? "لا توجد رسائل بعد. ابدأ المحادثة!"
              : "No messages yet. Start the conversation!"}
          </Text>
        </View>
      ) : (
        messages
          .sort(
            (a, b) =>
              new Date(a.created_at).getTime() -
              new Date(b.created_at).getTime()
          )
          .map((msg) => (
            <MessageBubble
              key={msg.message_id}
              message={msg}
              isMyMessage={msg.sender_id === userId}
              language={language}
              onEdit={() => updateMessage(msg.message_id, msg.message)}
              onDelete={() => deleteMessage(msg.message_id)}
              currentUserId={userId}
              productOwnerId={productOwnerId}
            />
          ))
      )}
    </View>
  );
}
