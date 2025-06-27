import { MessageItem } from "@/components/Chats/MessageItem";
import { ChatService } from "@/lib/services/chat-service";
import { OptimizedChatStorage } from "@/lib/services/ChatListStorage";
import EnhancedChatService from "@/lib/services/EnhancedChatService";
import { useAuthStore } from "@/stores/useAuthStore";
import { LocalMessage } from "@/types/chat-types";
import { Ionicons } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system";

import { useLocalSearchParams } from "expo-router";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Alert,
  Dimensions,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

import { useVoiceRecorder } from "@/components/Chats/Recording";
import { uploadAudioToCloudChat } from "@/lib/idriveE2Simple";

const ChatRoom = () => {
  const [messages, setMessages] = useState<LocalMessage[]>([]);
  const [input, setInput] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const [isTyping, setIsTyping] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const typingTimeoutRef = useRef<number | null>(null);
  const { chatId } = useLocalSearchParams<{ chatId: string }>();

  const { user } = useAuthStore();
  const userId = user?.id;

  const {
    isRecording: isVoiceRecording,
    startRecording: startVoiceRecording,
    stopRecording: stopVoiceRecording,
    hasPermission: hasRecordingPermission,
  } = useVoiceRecorder();

  // Handle recording permission
  useEffect(() => {
    if (hasRecordingPermission === false) {
      Alert.alert(
        "Permission Required",
        "Please enable microphone access in settings"
      );
    }
  }, [hasRecordingPermission]);

  // Stop and send recordingn
  const stopAndSendRecording = async () => {
    if (!isVoiceRecording) {
      console.warn("⛔ No active recording to stop");
      return;
    }

    if (!userId || !chatId) {
      console.warn("⛔ Missing userId or chatId");
      return;
    }

    try {
      const result = await stopVoiceRecording();
      console.log("🎤 Recording stopped:", result);

      if (!result || !result.uri || !result.duration) {
        console.warn("⛔ No recording result");
        return;
      }

      if (result.duration < 0.5) {
        console.warn("⛔ التسجيل قصير جدًا");
        await FileSystem.deleteAsync(result.uri).catch(console.warn);
        return;
      }

      const clientId = `audio-${Date.now()}`;
      const audioUrl = await uploadAudioToCloudChat(result.uri);

      await ChatService.sendMessage(
        chatId,
        userId,
        "",
        "audio",
        clientId,
        audioUrl,
        result.uri,
        result.duration
      );

      loadMessages();
      flatListRef.current?.scrollToEnd({ animated: true });
    } catch (error) {
      console.error("Error sending audio:", error);
    }
  };

  // In your component
  useEffect(() => {
    return () => {
      // Clean up any active recording when component unmounts
      if (isVoiceRecording) {
        stopVoiceRecording().catch(console.warn);
      }
    };
  }, [isVoiceRecording]);
  // Memoized time formatter
  const formatTime = useCallback((dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleTimeString("ar-SA", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
    } catch {
      return "";
    }
  }, []);

  // Optimized message handler
  const handleNewMessage = useCallback((msg: any) => {
    // Convert RealtimeMessagePayload & { sender_id: string } to LocalMessage

    OptimizedChatStorage.batchUpdate({
      upsert: [
        {
          chat_id: msg.chat_id,
          last_message: msg.content,
          last_message_time:
            msg.sent_at ?? msg.timestamp ?? new Date().toISOString(),
          last_message_at: msg.sent_at,
          unread_count: 0,
        },
      ],
    });

    const localMsg: LocalMessage = {
      ...msg,
      message_id: msg.message_id,
      sender_id: msg.sender_id,
      message_type: msg.message_type as LocalMessage["message_type"],
      content: msg.content,
      sent_at: msg.sent_at ?? msg.timestamp ?? new Date().toISOString(),
      is_read: msg.is_read ?? false,
      is_deleted: msg.is_deleted ?? false,
      status: "sent",
      // Add any other necessary field mappings here
    };

    setMessages((prev) => {
      // Fast existence check using Map
      const messageMap = new Map(prev.map((m) => [m.message_id, m]));
      if (messageMap.has(localMsg.message_id)) return prev;

      // Optimized insertion (O(1) instead of O(n log n))
      const lastMessage = prev[prev.length - 1];
      const shouldAppend =
        lastMessage &&
        new Date(localMsg.sent_at || localMsg.timestamp || 0) >
          new Date(lastMessage.sent_at || lastMessage.timestamp || 0);

      return shouldAppend ? [...prev, localMsg] : [localMsg, ...prev];
    });

    requestAnimationFrame(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    });
  }, []);

  // Efficient state updaters
  const updateMessage = useCallback((msg: any) => {
    // Convert RealtimeMessagePayload & { sender_id: string } to LocalMessage
    const localMsg: LocalMessage = {
      ...msg,
      message_id: msg.message_id,
      sender_id: msg.sender_id,
      message_type: msg.message_type as LocalMessage["message_type"],
      content: msg.content,
      sent_at: msg.sent_at ?? msg.timestamp ?? new Date().toISOString(),
      is_read: msg.is_read ?? false,
      is_deleted: msg.is_deleted ?? false,
      status: "sent",
    };
    setMessages((prev) =>
      prev.map((m) =>
        m.message_id === localMsg.message_id ? { ...m, ...localMsg } : m
      )
    );
  }, []);

  const deleteMessage = useCallback((messageId: string) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.message_id === messageId ? { ...msg, is_deleted: true } : msg
      )
    );
  }, []);

  const markMessageRead = useCallback((messageId: string) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.message_id === messageId ? { ...msg, is_read: true } : msg
      )
    );
  }, []);

  // Typing indicator optimization
  const handleInputChange = useCallback(
    (text: string) => {
      setInput(text);

      // Debounced typing indicator
      if (text.length > 0 && !isTyping) {
        setIsTyping(true);
      }

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      typingTimeoutRef.current = setTimeout(() => {
        setIsTyping(false);
      }, 1000) as unknown as number;
    },
    [isTyping]
  );

  // Memoized message loader
  const loadMessages = useCallback(async () => {
    if (!chatId || !userId) return;

    try {
      setIsLoading(true);
      const localMessages = await ChatService.getChatMessages(chatId);
      setMessages(localMessages);
    } catch (error) {
      console.error("Error loading messages:", error);
    } finally {
      setIsLoading(false);
    }
  }, [chatId, userId]);

  // Effect optimizations
  useEffect(() => {
    if (!chatId || !userId) return;

    loadMessages();

    const interval = setInterval(() => {
      ChatService.syncOfflineMessages();
    }, 30000);

    const subscription = EnhancedChatService.subscribeToUserChatsRealtime(
      [chatId],
      userId,
      {
        onNewMessage: handleNewMessage,
        onMessageUpdated: updateMessage,
        onMessageDeleted: deleteMessage,
        onMessageRead: markMessageRead,
        onTyping: (userId, chatId, isTyping) => {
          setTypingUsers((prev) => {
            const newSet = new Set(prev);
            isTyping ? newSet.add(userId) : newSet.delete(userId);
            return newSet;
          });
        },
        onUserOnline: (userId, isOnline) => {
          setOnlineUsers((prev) => {
            const newSet = new Set(prev);
            isOnline ? newSet.add(userId) : newSet.delete(userId);
            return newSet;
          });
        },
      }
    );

    return () => {
      clearInterval(interval);
      subscription.unsubscribe();
      typingTimeoutRef.current && clearTimeout(typingTimeoutRef.current);
    };
  }, [
    chatId,
    userId,
    handleNewMessage,
    updateMessage,
    deleteMessage,
    markMessageRead,
    loadMessages,
  ]);

  // Optimized unread messages handler
  useEffect(() => {
    if (!chatId || !userId || messages.length === 0) return;

    const unreadMessageIds = messages
      .filter(
        (msg) => !msg.is_read && msg.sender_id !== userId && !msg.is_deleted
      )
      .map((msg) => msg.message_id);

    if (unreadMessageIds.length > 0) {
      EnhancedChatService.markMessagesAsRead(chatId, userId, unreadMessageIds);
    }
  }, [messages, chatId, userId]);

  // Memoized send handler
  const handleSend = useCallback(async () => {
    if (!input.trim() || !userId) return;

    const messageText = input.trim();
    setInput("");

    try {
      await ChatService.sendMessage(chatId, userId, messageText, "text");
      await loadMessages();

      requestAnimationFrame(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      });
    } catch (error) {
      console.error("Error sending message:", error);
      Alert.alert("خطأ", "فشل في إرسال الرسالة");
    }
  }, [input, chatId, userId, loadMessages]);

  // Memoized delete handler
  const handleDelete = useCallback(
    async (message_id: string) => {
      setDeletingId(message_id);
      try {
        const success = await ChatService.deleteMessage(
          chatId,
          message_id,
          true
        );
        success
          ? deleteMessage(message_id)
          : Alert.alert("خطأ", "فشل في حذف الرسالة");
      } catch (error) {
        console.error("Error deleting message:", error);
        Alert.alert("خطأ", "حدث خطأ أثناء حذف الرسالة");
      } finally {
        setDeletingId(null);
      }
    },
    [chatId, deleteMessage]
  );

  // Memoized delete confirmation
  const confirmDelete = useCallback(
    (message_id: string) => {
      handleDelete(message_id);
    },
    [handleDelete]
  );

  // Optimized render items
  const renderItem = useCallback(
    ({ item }: { item: LocalMessage }) => (
      <MessageItem
        item={item}
        userId={userId}
        deletingId={deletingId}
        confirmDelete={confirmDelete}
        formatTime={formatTime}
      />
    ),
    [userId, deletingId, confirmDelete, formatTime]
  );

  // Memoized typing indicator
  const typingIndicator = useMemo(() => {
    if (typingUsers.size === 0) return null;

    return (
      <View style={styles.typingIndicator}>
        <View style={styles.typingDots}>
          <View style={[styles.dot, styles.dot1]} />
          <View style={[styles.dot, styles.dot2]} />
          <View style={[styles.dot, styles.dot3]} />
        </View>
        <Text style={styles.typingText}>
          {typingUsers.size === 1 ? "يكتب..." : `${typingUsers.size} يكتبون...`}
        </Text>
      </View>
    );
  }, [typingUsers.size]);
  let pressStartTime = 0;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "height" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
    >
      <View style={styles.chatContainer}>
        <Text style={{ display: "none" }}>
          {isTyping ? "يكتب... hossin" : ""}
        </Text>
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.message_id}
          renderItem={renderItem}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => {
            requestAnimationFrame(() => {
              flatListRef.current?.scrollToEnd({ animated: true });
            });
          }}
          initialNumToRender={15}
          maxToRenderPerBatch={10}
          windowSize={21}
          removeClippedSubviews={true}
        />

        {typingIndicator}

        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              placeholder="اكتب رسالة..."
              placeholderTextColor="#707070"
              value={input}
              onChangeText={handleInputChange}
              style={styles.input}
              multiline
              maxLength={1000}
              textAlignVertical="center"
            />
            <TouchableOpacity
              onPressIn={() => {
                pressStartTime = Date.now();
                startVoiceRecording();
              }}
              onPressOut={async () => {
                const duration = (Date.now() - pressStartTime) / 1000;
                await stopAndSendRecording();

                if (duration < 0.5) {
                  console.warn("⛔ التسجيل قصير جدًا");
                }
              }}
              style={styles.voiceButton}
              disabled={!hasRecordingPermission}
            >
              <Ionicons
                name={isVoiceRecording ? "stop" : "mic"}
                size={24}
                color="#fff"
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSend}
              disabled={!input.trim() || isLoading}
              style={[
                styles.sendButton,
                (!input.trim() || isLoading) && styles.sendButtonDisabled,
              ]}
            >
              <Ionicons
                name="send"
                size={20}
                color={!input.trim() || isLoading ? "#999" : "#FFFFFF"}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAFA",
  },
  chatContainer: {
    flex: 1,
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexGrow: 1,
    justifyContent: "flex-end",
  },
  voiceButton: {
    marginLeft: 8,
    backgroundColor: "#4CAF50",
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
  },

  messageWrapper: {
    marginVertical: 2,
    width: "100%",
    paddingHorizontal: 4,
  },
  myMessageWrapper: {
    alignItems: "flex-end",
  },
  messageContainer: {
    flexDirection: "row",
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 8,
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    maxWidth: width * 0.75,
    minWidth: 80,
  },
  myMessage: {
    backgroundColor: "#FF6E4E",
    borderBottomRightRadius: 4,
    alignSelf: "flex-end",
  },
  otherMessage: {
    backgroundColor: "#FFFFFF",
    borderBottomLeftRadius: 4,
    alignSelf: "flex-start",
  },
  deletedMessageContainer: {
    backgroundColor: "#f0f0f0",
  },
  messageContent: {
    flex: 1,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
    marginBottom: 4,
  },
  myMessageText: {
    color: "#FFFFFF",
  },
  otherMessageText: {
    color: "#000000",
  },
  deletedMessageText: {
    color: "#707070",
    fontStyle: "italic",
  },
  messageFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 2,
  },
  messageTime: {
    fontSize: 11,
    opacity: 0.7,
  },
  myMessageTime: {
    color: "#FFFFFF",
  },
  otherMessageTime: {
    color: "#707070",
  },
  messageStatusContainer: {
    marginLeft: 4,
  },
  statusText: {
    fontSize: 11,
    color: "#707070",
    marginTop: 2,
  },
  failedText: {
    color: "#ff4444",
  },
  deleteButton: {
    marginLeft: 8,
    justifyContent: "center",
    alignItems: "center",
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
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
  // Typing indicator styles
  typingIndicator: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#FFFFFF",
  },
  typingDots: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#707070",
    marginHorizontal: 1,
  },
  dot1: {
    opacity: 0.4,
  },
  dot2: {
    opacity: 0.6,
  },
  dot3: {
    opacity: 0.8,
  },
  typingText: {
    fontSize: 12,
    color: "#707070",
    fontStyle: "italic",
  },
});

export default ChatRoom;
