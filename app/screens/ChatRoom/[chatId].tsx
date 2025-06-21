import MessageBubbleChat from "@/components/Chats/MessageBubbleChat";
import { MessageService } from "@/lib/messgaesServers2";
import { useAuthStore } from "@/stores/useAuthStore";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const ChatRoom = () => {
  const { chatId } = useLocalSearchParams<{ chatId: string }>();
  const [messageInput, setMessageInput] = useState("");
  const { user } = useAuthStore();
  const [messages, setMessages] = useState<any[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const flatListRef = useRef<FlatList>(null);
  const clientMessageIds = useRef(new Set<string>()).current;
  const isScreenFocused = useRef(true);
  const messagesRef = useRef<any[]>([]);

  // Keep ref updated
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Mark visible messages as read
  const markVisibleAsRead = useCallback(async () => {
    if (!chatId || !user) return;

    const unreadIds = messagesRef.current
      .filter((msg) => msg.sender_id !== user.id && !msg.is_read)
      .map((msg) => msg.message_id);

    if (unreadIds.length === 0) return;

    try {
      await MessageService.markMessagesAsRead(chatId, unreadIds);
      setMessages((prev) =>
        prev.map((msg) => ({
          ...msg,
          is_read: unreadIds.includes(msg.message_id) ? true : msg.is_read,
        }))
      );
    } catch (error) {
      console.error("Error marking messages as read:", error);
    }
  }, [chatId, user]);

  // Fixed: Properly mark messages as read when entering chat
  useFocusEffect(
    useCallback(() => {
      isScreenFocused.current = true;

      const markAsRead = async () => {
        if (!chatId || !user) return;

        // 1. Mark messages as read
        await MessageService.markChatMessagesAsRead(chatId, user.id);

        // 2. Reset unread count for this chat
        await MessageService.resetChatUnreadCount(chatId, user.id);

        // 3. Update local messages
        setMessages((prev) =>
          prev.map((msg) => ({
            ...msg,
            is_read: msg.sender_id === user.id ? msg.is_read : true,
          }))
        );
      };

      markAsRead();

      return () => {
        isScreenFocused.current = false;
      };
    }, [chatId, user])
  );

  // Load messages
  useEffect(() => {
    if (!chatId || !user) return;

    const loadChat = async () => {
      setIsLoading(true);
      try {
        // Load cache and server in parallel
        const [cachedMessages, serverData] = await Promise.all([
          MessageService.getCachedMessages(chatId),
          MessageService.getChatWithMessages(chatId),
        ]);

        // Use server data if available, else cache
        const initialMessages = serverData?.messages || cachedMessages;
        setMessages(initialMessages);

        // Cache if we have server data
        if (serverData) {
          await MessageService.cacheMessages(chatId, initialMessages);
        }

        // Mark existing as read
        await markVisibleAsRead();
      } catch (error) {
        console.error("Error loading chat:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadChat();
  }, [chatId, user, markVisibleAsRead]);

  // Realtime subscription
  useEffect(() => {
    if (!chatId || !user) return;

    const handleNewMessage = async (newMessage: any) => {
      if (newMessage.sender_id === user.id) return;

      // Mark as read immediately if screen focused
      if (isScreenFocused.current) {
        await MessageService.markMessagesAsRead(chatId, [
          newMessage.message_id,
        ]);
        newMessage.is_read = true;

        // Also reset chat unread count
        await MessageService.resetChatUnreadCount(chatId, user.id);
      }

      setMessages((prev) => {
        const updated = [...prev, newMessage];
        MessageService.cacheMessages(chatId, updated);
        return updated;
      });

      setTimeout(
        () => flatListRef.current?.scrollToEnd({ animated: true }),
        100
      );
    };

    const channel = MessageService.subscribeToChatRoom(
      chatId,
      user.id,
      handleNewMessage
    );

    // Cleanup must be synchronous
    return () => {
      channel.unsubscribe();
    };
  }, [chatId, user]);

  const handleSend = useCallback(async () => {
    if (!messageInput.trim() || !user || !chatId || isSending) return;
    setIsSending(true);

    // Client-side ID for optimistic UI
    const clientId = `client-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 9)}`;
    clientMessageIds.add(clientId);

    // Optimistic message
    const tempMessage = {
      message_id: clientId,
      chat_id: chatId,
      sender_id: user.id,
      content: messageInput,
      is_read: false,
      sent_at: new Date().toISOString(),
      sender: {
        full_name: user.name,
        profile_image: user.profile?.profile_image,
      },
      __status: "sending",
    };

    setMessages((prev) => [...prev, tempMessage]);
    setMessageInput("");

    try {
      // Send to server
      const sentMessage = await MessageService.sendMessage(
        chatId,
        user.id,
        messageInput
      );

      if (sentMessage) {
        // Replace optimistic message with server response
        setMessages((prev) =>
          prev.map((m) =>
            m.message_id === clientId
              ? { ...sentMessage, __status: "delivered" }
              : m
          )
        );
        await MessageService.updateMessageInCache(chatId, sentMessage);
      }
    } catch (error) {
      // Mark as failed
      setMessages((prev) =>
        prev.map((m) =>
          m.message_id === clientId ? { ...m, __status: "failed" } : m
        )
      );
    } finally {
      setIsSending(false);
      clientMessageIds.delete(clientId);
      setTimeout(
        () => flatListRef.current?.scrollToEnd({ animated: true }),
        100
      );
    }
  }, [messageInput, user, chatId, isSending]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.message_id}
        renderItem={({ item }) => (
          <MessageBubbleChat
            message={item}
            isCurrentUser={item.sender_id === user?.id}
          />
        )}
        onContentSizeChange={() =>
          flatListRef.current?.scrollToEnd({ animated: true })
        }
        contentContainerStyle={styles.messagesContainer}
      />
      <View style={styles.inputContainer}>
        <TextInput
          value={messageInput}
          onChangeText={setMessageInput}
          placeholder="Type a message..."
          style={styles.input}
          multiline
          onSubmitEditing={handleSend}
          editable={!isSending}
        />
        {isSending ? (
          <ActivityIndicator style={styles.sendButton} color="#007bff" />
        ) : (
          <Text style={styles.sendButton} onPress={handleSend}>
            ➤
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 12,
    backgroundColor: "#f0f4f8",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  messagesContainer: {
    paddingBottom: 16,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
    paddingTop: 8,
    backgroundColor: "#fff",
    padding: 8,
    borderRadius: 24,
    marginTop: 8,
  },
  input: {
    flex: 1,
    maxHeight: 120,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 16,
  },
  sendButton: {
    fontSize: 24,
    padding: 8,
    color: "#007bff",
  },
});

export default ChatRoom;
