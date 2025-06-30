import { MessageItem } from "@/components/Chats/MessageItem";
import { ChatService } from "@/lib/services/chat-service";
import { OptimizedChatStorage } from "@/lib/services/ChatListStorage";
import { useAuthStore } from "@/stores/useAuthStore";
import { LocalMessage } from "@/types/chat-types";
import { Ionicons } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system";

import { useFocusEffect, useLocalSearchParams } from "expo-router";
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
import { trackUserActivity } from "@/lib/lastSeenTracker";
import { EnhancedChatService } from "@/lib/services/EnhancedChatService";
import { Database } from "@/supaDb/types/supabase";

const ChatRoom = () => {
  const [messages, setMessages] = useState<LocalMessage[]>([]);
  const [input, setInput] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Record<string, number>>({});
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const [isTyping, setIsTyping] = useState(false);
  const [isComponentMounted, setIsComponentMounted] = useState(true);

  const flatListRef = useRef<FlatList>(null);
  const typingTimeoutRef = useRef<number | null>(null);
  const chatServiceRef = useRef<EnhancedChatService | null>(null);
  const subscriptionRef = useRef<any>(null);
  const syncIntervalRef = useRef<number | NodeJS.Timeout | null>(null);

  const { chatId } = useLocalSearchParams<{ chatId: string }>();
  const { user } = useAuthStore();
  const userId = user?.id;

  const {
    isRecording: isVoiceRecording,
    startRecording: startVoiceRecording,
    stopRecording: stopVoiceRecording,
    hasPermission: hasRecordingPermission,
  } = useVoiceRecorder();

  // استخدام useFocusEffect لمعرفة متى يدخل ويخرج المستخدم من الشاشة
  useFocusEffect(
    useCallback(() => {
      console.log("📱 ChatRoom focused - starting realtime connections");
      setIsComponentMounted(true);

      // إعادة تشغيل الاتصالات في الوقت الحقيقي
      if (chatId && userId && chatServiceRef.current) {
        initializeRealtimeSubscription();
      }

      return () => {
        console.log("📱 ChatRoom unfocused - stopping realtime connections");
        setIsComponentMounted(false);
        cleanupRealtimeConnections();
      };
    }, [chatId, userId])
  );

  // تنظيف شامل عند إلغاء تحميل المكون
  useEffect(() => {
    return () => {
      console.log("🧹 ChatRoom unmounting - full cleanup");
      performFullCleanup();
    };
  }, []);

  // دالة تنظيف الاتصالات في الوقت الحقيقي
  const cleanupRealtimeConnections = useCallback(() => {
    console.log("🔌 Cleaning up realtime connections...");

    // إيقاف الاشتراك
    if (subscriptionRef.current) {
      subscriptionRef.current.unsubscribe();
      subscriptionRef.current = null;
    }

    // إيقاف مؤشر الكتابة
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }

    // إرسال إشارة توقف الكتابة إذا كان المستخدم يكتب
    if (isTyping && chatId && chatServiceRef.current) {
      chatServiceRef.current.sendTypingIndicator(chatId, false);
      setIsTyping(false);
    }

    // إلغاء اشتراك المستخدم من الخدمة
    if (userId && chatServiceRef.current) {
      chatServiceRef.current.unsubscribeUser(userId);
    }

    // إيقاف مزامنة الرسائل
    if (syncIntervalRef.current) {
      clearInterval(syncIntervalRef.current);
      syncIntervalRef.current = null;
    }

    console.log("✅ Realtime connections cleaned up");
  }, [chatId, userId, isTyping]);

  // دالة التنظيف الشامل
  const performFullCleanup = useCallback(() => {
    cleanupRealtimeConnections();

    // تدمير خدمة الدردشة المحسنة
    if (chatServiceRef.current) {
      chatServiceRef.current.destroy();
      chatServiceRef.current = null;
    }

    // إيقاف التسجيل الصوتي إذا كان نشطًا
    if (isVoiceRecording) {
      stopVoiceRecording().catch(console.warn);
    }

    console.log("🧹 Full cleanup completed");
  }, [isVoiceRecording, cleanupRealtimeConnections]);

  // Handle recording permission
  useEffect(() => {
    if (hasRecordingPermission === false) {
      Alert.alert(
        "Permission Required",
        "Please enable microphone access in settings"
      );
    }
  }, [hasRecordingPermission]);

  // Stop and send recording

  // 5. تحديث stopAndSendRecording
  const stopAndSendRecording = async () => {
    if (!isVoiceRecording || !isComponentMounted) {
      console.warn("⛔ No active recording to stop or component unmounted");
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
    } catch (error) {
      console.error("Error sending audio:", error);
    }
  };
  // Handle typing state changes
  const handleTypingState = useCallback(
    (userId: string, isTyping: boolean) => {
      if (!isComponentMounted) return;

      setTypingUsers((prev) => {
        const newState = { ...prev };
        if (isTyping) {
          newState[userId] = Date.now() + 3000; // 3 seconds timeout
        } else {
          delete newState[userId];
        }
        return newState;
      });
    },
    [isComponentMounted]
  );

  // Typing indicator cleanup effect
  useEffect(() => {
    if (!isComponentMounted) return;

    const interval = setInterval(() => {
      const now = Date.now();
      setTypingUsers((prev) => {
        const updated = Object.entries(prev).filter(
          ([_, expiry]) => expiry > now
        );
        return Object.fromEntries(updated);
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isComponentMounted]);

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

  // 2. تحديث handleNewMessage لمنع التكرار
  const handleNewMessage = useCallback(
    (msg: Database["public"]["Tables"]["messages"]["Row"]) => {
      if (!isComponentMounted) return;

      console.log("📥 New realtime message received", msg);

      const localMsg: LocalMessage = {
        message_id: msg.message_id,
        chat_id: msg.chat_id,
        sender_id: msg.sender_id,
        content: msg.content,
        sent_at: msg.sent_at,
        is_read: msg.is_read,
        is_deleted: msg.is_deleted,
        is_edited: msg.is_edited,
        message_type: msg.message_type as any,
        media_url: msg.media_url ?? "",
        status: "sent",
        timestamp: msg.sent_at ?? new Date().toISOString(),
      };

      // ✅ تحديث التخزين المحلي
      OptimizedChatStorage.batchUpdate({
        upsert: [
          {
            chat_id: msg.chat_id,
            last_message: msg.content,
            last_message_time: msg.sent_at,
            unread_count: 0,
          },
        ],
      });

      // ✅ إضافة الرسالة مع فحص التكرار محسن
      setMessages((prev) => {
        // تحقق من وجود الرسالة
        const existingIndex = prev.findIndex(
          (m) => m.message_id === localMsg.message_id
        );

        if (existingIndex !== -1) {
          // إذا كانت موجودة، قم بتحديثها
          const updated = [...prev];
          updated[existingIndex] = localMsg;
          return updated;
        }

        // إذا لم تكن موجودة، أضفها
        const newMessages = [...prev, localMsg];
        newMessages.sort(
          (a, b) =>
            new Date(a.sent_at).getTime() - new Date(b.sent_at).getTime()
        );
        return newMessages;
      });

      // ✅ التمرير للأسفل فقط للرسائل الجديدة
      if (isComponentMounted) {
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
      }
    },
    [isComponentMounted]
  );

  // Initialize chat service once
  useEffect(() => {
    if (!userId) return;

    console.log("🔧 Initializing chat service...");
    chatServiceRef.current = new EnhancedChatService(
      process.env.EXPO_PUBLIC_SUPABASE_URL!,
      process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
      userId
    );

    return () => {
      // التنظيف سيتم في performFullCleanup
    };
  }, [userId]);

  // Efficient state updaters
  const updateMessage = useCallback(
    (msg: any) => {
      if (!isComponentMounted) return;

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
    },
    [isComponentMounted]
  );

  const deleteMessage = useCallback(
    (messageId: string) => {
      if (!isComponentMounted) return;

      setMessages((prev) =>
        prev.map((msg) =>
          msg.message_id === messageId ? { ...msg, is_deleted: true } : msg
        )
      );
    },
    [isComponentMounted]
  );

  const markMessageRead = useCallback(
    (messageId: string) => {
      if (!isComponentMounted) return;

      setMessages((prev) =>
        prev.map((msg) =>
          msg.message_id === messageId ? { ...msg, is_read: true } : msg
        )
      );
    },
    [isComponentMounted]
  );

  const handleInputChange = useCallback(
    (text: string) => {
      if (!isComponentMounted) return;

      setInput(text);
      if (!chatId) return;

      // Clear previous timeout
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

      // Send typing started
      if (text.length > 0 && chatServiceRef.current) {
        chatServiceRef.current.sendTypingIndicator(chatId, true);
        setIsTyping(true);
      }

      // Set timeout to send typing stopped
      typingTimeoutRef.current = setTimeout(() => {
        if (chatServiceRef.current && isComponentMounted) {
          chatServiceRef.current.sendTypingIndicator(chatId, false);
          setIsTyping(false);
        }
      }, 3000);
    },
    [chatId, isComponentMounted]
  );

  // Memoized message loader
  const loadMessages = useCallback(async () => {
    if (!chatId || !userId || !isComponentMounted) return;

    try {
      setIsLoading(true);
      const localMessages = await ChatService.getChatMessages(chatId);
      if (isComponentMounted) {
        setMessages(localMessages);
      }
    } catch (error) {
      console.error("Error loading messages:", error);
    } finally {
      if (isComponentMounted) {
        setIsLoading(false);
      }
    }
  }, [chatId, userId, isComponentMounted]);

  // 3. تحديث initializeRealtimeSubscription لإضافة المزيد من التشخيص
  const initializeRealtimeSubscription = useCallback(() => {
    if (!chatId || !userId || !chatServiceRef.current || !isComponentMounted) {
      console.warn("⚠️ Cannot initialize subscription:", {
        chatId: !!chatId,
        userId: !!userId,
        chatService: !!chatServiceRef.current,
        mounted: isComponentMounted,
      });
      return;
    }

    console.log("🚀 Initializing realtime subscription for chat:", chatId);

    // تنظيف الاشتراك السابق أولاً
    if (subscriptionRef.current) {
      console.log("🧹 Cleaning up previous subscription");
      subscriptionRef.current.unsubscribe();
    }

    // إنشاء اشتراك جديد
    subscriptionRef.current =
      chatServiceRef.current.subscribeToUserChatsRealtime([chatId], {
        onNewMessage: (msg) => {
          console.log("🔥 Realtime: New message event triggered", msg);
          trackUserActivity("MESSAGE_SENT");
          handleNewMessage(msg);
        },
        onMessageUpdate: (msg) => {
          console.log("🔄 Realtime: Message update event", msg);
          updateMessage(msg);
        },
        onMessageDelete: (messageId) => {
          console.log("🗑️ Realtime: Message delete event", messageId);
          deleteMessage(messageId);
        },
        onMessageRead: ({ messageId }) => {
          console.log("👁️ Realtime: Message read event", messageId);
          markMessageRead(messageId);
        },
        onTypingStart: (userId) => {
          console.log("⌨️ Realtime: Typing start", userId);
          handleTypingState(userId, true);
        },
        onTypingStop: (userId) => {
          console.log("⌨️ Realtime: Typing stop", userId);
          handleTypingState(userId, false);
        },
        onPresenceUpdate: (presenceState) => {
          console.log("👥 Realtime: Presence update", presenceState);
          const online = new Set<string>();
          presenceState.forEach((userData) => {
            if (userData.online_at) online.add(userData.userId);
          });
          setOnlineUsers(online);
        },
      });

    console.log("✅ Realtime subscription initialized successfully");
  }, [
    chatId,
    userId,
    isComponentMounted,
    handleNewMessage,
    updateMessage,
    deleteMessage,
    markMessageRead,
    handleTypingState,
  ]);

  // 4. إضافة useEffect لمراقبة حالة الاتصال
  useEffect(() => {
    if (!chatServiceRef.current) return;

    const checkServiceHealth = () => {
      const status = chatServiceRef.current?.getStatus();
      console.log("🏥 Service health check:", status);

      if (status && !status.isOnline) {
        console.warn("⚠️ Service is offline!");
      }
    };

    const healthInterval = setInterval(checkServiceHealth, 10000); // كل 10 ثواني

    return () => clearInterval(healthInterval);
  }, []);
  // Load messages and setup sync interval
  useEffect(() => {
    if (!isComponentMounted) return;

    loadMessages();

    // إعداد مزامنة الرسائل
    syncIntervalRef.current = setInterval(() => {
      if (isComponentMounted) {
        ChatService.syncOfflineMessages();
      }
    }, 30000);

    return () => {
      if (syncIntervalRef.current) {
        clearInterval(syncIntervalRef.current);
        syncIntervalRef.current = null;
      }
    };
  }, [loadMessages, isComponentMounted]);

  // Optimized unread messages handler
  useEffect(() => {
    if (!chatId || !userId || messages.length === 0 || !isComponentMounted)
      return;

    const unreadMessageIds = messages
      .filter(
        (msg) => !msg.is_read && msg.sender_id !== userId && !msg.is_deleted
      )
      .map((msg) => msg.message_id);

    if (unreadMessageIds.length > 0 && chatServiceRef.current) {
      chatServiceRef.current.markMessagesAsRead(chatId, unreadMessageIds);
    }
  }, [messages, chatId, userId, isComponentMounted]);

  // 1. تحديث handleSend لإزالة إعادة تحميل الرسائل
  const handleSend = useCallback(async () => {
    if (!input.trim() || !userId || !isComponentMounted) return;

    const messageText = input.trim();
    setInput("");

    try {
      await ChatService.sendMessage(chatId, userId, messageText, "text");
      // ❌ إزالة هذا السطر - الرسالة ستأتي عبر Realtime
      // await loadMessages();

      // ✅ فقط التمرير للأسفل
      if (isComponentMounted) {
        requestAnimationFrame(() => {
          if (isComponentMounted) {
            flatListRef.current?.scrollToEnd({ animated: true });
          }
        });
      }
    } catch (error) {
      console.error("Error sending message:", error);
      if (isComponentMounted) {
        Alert.alert("خطأ", "فشل في إرسال الرسالة");
      }
    }
  }, [input, chatId, userId, isComponentMounted]); // إزالة loadMessages من dependencie
  // Memoized delete handler
  const handleDelete = useCallback(
    async (message_id: string) => {
      if (!isComponentMounted) return;

      setDeletingId(message_id);
      try {
        const success = await ChatService.deleteMessage(
          chatId,
          message_id,
          true
        );
        if (isComponentMounted) {
          success
            ? deleteMessage(message_id)
            : Alert.alert("خطأ", "فشل في حذف الرسالة");
        }
      } catch (error) {
        console.error("Error deleting message:", error);
        if (isComponentMounted) {
          Alert.alert("خطأ", "حدث خطأ أثناء حذف الرسالة");
        }
      } finally {
        if (isComponentMounted) {
          setDeletingId(null);
        }
      }
    },
    [chatId, deleteMessage, isComponentMounted]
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

  const typingIndicator = useMemo(() => {
    if (!isComponentMounted) return null;

    const activeTypingUsers = Object.keys(typingUsers).filter(
      (id) => id !== userId && typingUsers[id] > Date.now()
    );
    if (activeTypingUsers.length === 0) return null;

    return (
      <View style={styles.typingIndicator}>
        <View style={styles.typingDots}>
          <View style={[styles.dot, styles.dot1]} />
          <View style={[styles.dot, styles.dot2]} />
          <View style={[styles.dot, styles.dot3]} />
        </View>
        <Text style={styles.typingText}>
          {activeTypingUsers.length === 1
            ? "يكتب..."
            : `${activeTypingUsers.length} يكتبون...`}
        </Text>
      </View>
    );
  }, [typingUsers, userId, isComponentMounted]);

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
            if (isComponentMounted) {
              requestAnimationFrame(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
              });
            }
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
                if (!isComponentMounted) return;
                pressStartTime = Date.now();
                startVoiceRecording();
              }}
              onPressOut={async () => {
                if (!isComponentMounted) return;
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
              disabled={!input.trim() || isLoading || !isComponentMounted}
              style={[
                styles.sendButton,
                (!input.trim() || isLoading || !isComponentMounted) &&
                  styles.sendButtonDisabled,
              ]}
            >
              <Ionicons
                name="send"
                size={20}
                color={
                  !input.trim() || isLoading || !isComponentMounted
                    ? "#999"
                    : "#FFFFFF"
                }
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
