// screens/ChatRoom/components/MessageList.tsx
import { MessageItem } from "@/components/Chats/MessageItem";
import { LocalMessage } from "@/types/chat-types";
import { formatTime } from "@/utils/formatTime";
import React, { forwardRef } from "react";
import { FlatList, StyleSheet } from "react-native";

interface MessageListProps {
  messages: LocalMessage[];
  isLoading: boolean;
  isComponentMounted: boolean;
  userId?: string;
  deletingId?: string | null;
  confirmDelete: (id: string) => void;
}

const MessageList = forwardRef<FlatList<LocalMessage>, MessageListProps>(
  (
    {
      messages,
      isLoading,
      isComponentMounted,
      userId,
      deletingId,
      confirmDelete,
    },
    ref
  ) => {
    const renderItem = ({ item }: { item: LocalMessage }) => (
      <MessageItem
        item={item}
        userId={userId}
        deletingId={deletingId ?? null} // هنا نضمن أن القيمة إما string أو null فقط
        confirmDelete={confirmDelete}
        formatTime={formatTime}
      />
    );

    return (
      <FlatList
        ref={ref}
        data={messages}
        keyExtractor={(item) => item.message_id}
        renderItem={renderItem}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.messagesList}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => {
          if (isComponentMounted) {
            requestAnimationFrame(() => {
              (ref as any)?.current?.scrollToEnd({ animated: true });
            });
          }
        }}
        initialNumToRender={15}
        maxToRenderPerBatch={10}
        windowSize={21}
        removeClippedSubviews={true}
      />
    );
  }
);

const styles = StyleSheet.create({
  messagesList: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    paddingBottom: 80, // أو ارتفاع الـ InputToolbar
    flexGrow: 1,
    justifyContent: "flex-end",
  },
});

export default MessageList;
