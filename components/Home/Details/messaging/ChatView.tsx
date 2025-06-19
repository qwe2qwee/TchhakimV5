import { useChatStore } from "@/stores/useChatStore";
import { Message } from "@/types/product";
import React, { useCallback, useEffect, useMemo, useRef } from "react";
import { FlatList, Text, View } from "react-native"; // Changed to FlatList
import MessageBubble from "./MessageBubble";

interface ChatViewProps {
  messages: Message[];
  userId: string;
  updateMessage: (id: string, oldMessage: string) => void;
  deleteMessage: (id: string) => void;
  language: string;
  productOwnerId: string;
}

export default function ChatView({
  messages,
  userId,
  updateMessage,
  deleteMessage,
  language,
  productOwnerId,
}: ChatViewProps) {
  const flatListRef = useRef<FlatList>(null);
  const { setScrollFunction } = useChatStore();

  // Memoize sorted messages to avoid sorting on every render
  const sortedMessages = useMemo(() => {
    return [...messages].sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );
  }, [messages]);

  // Stable scroll function using useCallback
  const scrollToBottom = useCallback(() => {
    if (sortedMessages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [sortedMessages.length]);

  // Register scroll function
  useEffect(() => {
    setScrollFunction(scrollToBottom);
    scrollToBottom();

    return () => setScrollFunction(() => {});
  }, [scrollToBottom, setScrollFunction]);

  // Render empty state
  if (sortedMessages.length === 0) {
    return (
      <View className="flex-1 justify-center items-center py-8">
        <Text className="text-gray-500 text-center">
          {language === "ar"
            ? "لا توجد رسائل بعد. ابدأ المحادثة!"
            : "No messages yet. Start the conversation!"}
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      ref={flatListRef}
      data={sortedMessages}
      scrollEnabled={false}
      keyExtractor={(item) => item.message_id}
      renderItem={({ item }) => (
        <MessageBubble
          message={item}
          isMyMessage={item.sender_id === userId}
          language={language}
          onEdit={() => updateMessage(item.message_id, item.message)}
          onDelete={() => deleteMessage(item.message_id)}
          currentUserId={userId}
          productOwnerId={productOwnerId}
        />
      )}
      className="flex-1"
      contentContainerStyle={{ paddingVertical: 16 }}
      onContentSizeChange={() => scrollToBottom()}
      initialNumToRender={10}
      maxToRenderPerBatch={5}
      windowSize={7}
    />
  );
}
