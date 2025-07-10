import { translationProductMessaging } from "@/constants/langs/ProductsLang";
import { useChatStore } from "@/stores/useChatStore";
import { Language } from "@/types";
import { Message } from "@/types/product";
import React, { useCallback, useEffect, useMemo, useRef } from "react";
import { FlatList, Text, View } from "react-native"; // Changed to FlatList
import MessageBubble from "./MessageBubble";

interface ChatViewProps {
  messages: Message[];
  userId: string;
  updateMessage: (id: string, oldMessage: string) => void;
  deleteMessage: (id: string) => void;
  language: Language;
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
    return [...messages].sort((a, b) =>
      a.created_at.localeCompare(b.created_at)
    );
  }, [messages]);

  // Stable scroll function using useCallback
  const scrollToBottom = useCallback(() => {
    flatListRef.current?.scrollToEnd({ animated: true });
  }, []);

  const RenderItem = useCallback(
    ({ item }: { item: Message }) => (
      <MessageBubble
        message={item}
        isMyMessage={item.sender_id === userId}
        language={language}
        onEdit={() => updateMessage(item.message_id, item.message)}
        onDelete={() => deleteMessage(item.message_id)}
        currentUserId={userId}
        productOwnerId={productOwnerId}
      />
    ),
    [userId, language, updateMessage, deleteMessage, productOwnerId]
  );
  useEffect(() => {
    setScrollFunction(scrollToBottom);
    scrollToBottom();
    return () => setScrollFunction(() => {});
  }, [setScrollFunction, scrollToBottom]);

  // Render empty state
  if (sortedMessages.length === 0) {
    return (
      <View className="flex-1 justify-center items-center py-8">
        <Text className="text-gray-500 text-center">
          {translationProductMessaging.emptyMessages[language]}
        </Text>
      </View>
    );
  }

  const keyExtractor = useCallback((item: Message) => item.message_id, []);

  return (
    <FlatList
      ref={flatListRef}
      data={sortedMessages}
      scrollEnabled={false}
      removeClippedSubviews={true}
      keyExtractor={keyExtractor}
      renderItem={RenderItem}
      className="flex-1"
      contentContainerStyle={{ paddingVertical: 16 }}
      onContentSizeChange={() => scrollToBottom()}
      initialNumToRender={10}
      maxToRenderPerBatch={5}
      windowSize={7}
    />
  );
}
