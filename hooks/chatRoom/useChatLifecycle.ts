// screens/ChatRoom/hooks/useChatLifecycle.ts
import { useVoiceRecorder } from "@/components/Chats/Recording";
import { useAuth } from "@/hooks/useAuth";
import { uploadAudioToCloudChat } from "@/lib/idriveE2Simple";
import { trackUserActivity } from "@/lib/lastSeenTracker";
import { ChatService as ChatListService } from "@/lib/services/chat-list-service";
import { ChatService } from "@/lib/services/chat-service";

import { OptimizedChatStorage } from "@/lib/services/ChatListStorage";
import { EnhancedChatService } from "@/lib/services/EnhancedChatService";
import { Database } from "@/supaDb/types/supabase";
import { LocalMessage } from "@/types/chat-types";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, FlatList } from "react-native";
import { useMessageHandlers } from "./useMessageHandlers";

export function useChatLifecycle() {
  const [messages, setMessages] = useState<LocalMessage[]>([]);
  const [input, setInput] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isComponentMounted, setIsComponentMounted] = useState(true);
  const [partnerInfo, setPartnerInfo] = useState<{
    name: string;
    image: string;
    lastSeen: string | null;
  } | null>(null);

  const flatListRef = useRef<FlatList<LocalMessage> | null>(null);
  const chatServiceRef = useRef<EnhancedChatService | null>(null);
  const subscriptionRef = useRef<any>(null);
  const syncIntervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { chatId } = useLocalSearchParams<{ chatId: string }>();
  const { user } = useAuth();
  const userId = user?.id;

  const {
    isRecording: isVoiceRecording,
    startRecording: startVoiceRecording,
    stopRecording: stopVoiceRecording,
    hasPermission: hasRecordingPermissionRaw,
  } = useVoiceRecorder();

  const hasRecordingPermission = !!hasRecordingPermissionRaw; // هنا تحول القيمة لـ boolean صريح

  // دورة حياة التركيز على الشاشة
  useFocusEffect(
    useCallback(() => {
      setIsComponentMounted(true);
      if (chatId && userId && chatServiceRef.current) {
        initializeRealtimeSubscription();
      }

      return () => {
        setIsComponentMounted(false);
        cleanupRealtimeConnections();
      };
    }, [chatId, userId])
  );

  useEffect(() => {
    if (chatId && typeof chatId === "string") {
      ChatListService.getChatPartnerInfo(chatId).then(setPartnerInfo);
    }
  }, [chatId]);
  // التنظيف الكامل عند إلغاء التحميل
  useEffect(() => {
    return () => performFullCleanup();
  }, []);

  const cleanupRealtimeConnections = useCallback(() => {
    if (subscriptionRef.current) {
      subscriptionRef.current.unsubscribe();
      subscriptionRef.current = null;
    }

    if (userId && chatServiceRef.current) {
      chatServiceRef.current.unsubscribeUser(userId);
    }

    if (syncIntervalRef.current) {
      clearInterval(syncIntervalRef.current);
      syncIntervalRef.current = null;
    }
  }, [userId]);

  const performFullCleanup = useCallback(() => {
    cleanupRealtimeConnections();

    if (chatServiceRef.current) {
      chatServiceRef.current.destroy();
      chatServiceRef.current = null;
    }

    if (isVoiceRecording) {
      stopVoiceRecording().catch(console.warn);
    }
  }, [isVoiceRecording, cleanupRealtimeConnections]);

  // إيقاف وإرسال التسجيل الصوتي
  const stopAndSendRecording = async () => {
    if (!isVoiceRecording || !isComponentMounted || !userId || !chatId) return;

    try {
      const result = await stopVoiceRecording();
      if (!result?.uri || result.duration < 0.5) return;

      const clientId = `audio-${Date.now()}`;
      const audioUrl = await uploadAudioToCloudChat(result.uri);

      await ChatService.sendMessage(
        chatId,
        userId,
        "🎤",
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

  // معالجة الرسائل الجديدة
  const handleNewMessage = useCallback(
    (msg: Database["public"]["Tables"]["messages"]["Row"]) => {
      if (!isComponentMounted) return;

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
        created_at: new Date().toISOString(),
        status: "sent",
        timestamp: msg.sent_at ?? new Date().toISOString(),
      };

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

      setMessages((prev) => {
        const existingIndex = prev.findIndex(
          (m) => m.message_id === localMsg.message_id
        );
        if (existingIndex !== -1) {
          const updated = [...prev];
          updated[existingIndex] = localMsg;
          return updated;
        }

        const newMessages = [...prev, localMsg];
        newMessages.sort(
          (a, b) =>
            new Date(a.sent_at).getTime() - new Date(b.sent_at).getTime()
        );
        return newMessages;
      });

      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    },
    [isComponentMounted]
  );

  useEffect(() => {
    if (!userId) return;
    chatServiceRef.current = new EnhancedChatService(
      process.env.EXPO_PUBLIC_SUPABASE_URL!,
      process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
      userId
    );
  }, [userId]);

  const updateMessage = useCallback(
    (msg: any) => {
      if (!isComponentMounted) return;
      setMessages((prev) =>
        prev.map((m) =>
          m.message_id === msg.message_id ? { ...m, ...msg } : m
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
    },
    [isComponentMounted]
  );

  const loadMessages = useCallback(async () => {
    if (!chatId || !userId || !isComponentMounted) return;

    try {
      setIsLoading(true);
      const localMessages = await ChatService.getChatMessages(chatId);
      if (isComponentMounted) setMessages(localMessages);
    } catch (error) {
      console.error("Error loading messages:", error);
    } finally {
      if (isComponentMounted) setIsLoading(false);
    }
  }, [chatId, userId, isComponentMounted]);

  const initializeRealtimeSubscription = useCallback(() => {
    if (!chatId || !userId || !chatServiceRef.current) return;

    if (subscriptionRef.current) {
      subscriptionRef.current.unsubscribe();
    }

    subscriptionRef.current =
      chatServiceRef.current.subscribeToUserChatsRealtime([chatId], {
        onNewMessage: (msg) => {
          trackUserActivity("MESSAGE_SENT");
          handleNewMessage(msg);
        },
        onMessageUpdate: updateMessage,
        onMessageDelete: deleteMessage,
        onMessageRead: ({ messageId }) => markMessageRead(messageId),
      });
  }, [
    chatId,
    userId,
    handleNewMessage,
    updateMessage,
    deleteMessage,
    markMessageRead,
  ]);

  // فحص صحة الخدمة
  useEffect(() => {
    if (!chatServiceRef.current) return;
    const healthInterval = setInterval(() => {
      const status = chatServiceRef.current?.getStatus();
      if (status && !status.isOnline) console.warn("⚠️ Service is offline!");
    }, 10000);
    return () => clearInterval(healthInterval);
  }, []);

  // تحميل الرسائل والمزامنة
  useEffect(() => {
    if (!isComponentMounted) return;

    loadMessages();
    syncIntervalRef.current = setInterval(() => {
      if (isComponentMounted) ChatService.syncOfflineMessages();
    }, 30000);

    return () => {
      if (syncIntervalRef.current) clearInterval(syncIntervalRef.current);
    };
  }, [loadMessages, isComponentMounted]);

  // تحديد الرسائل غير المقروءة
  useEffect(() => {
    if (!chatId || !userId || messages.length === 0) return;

    const unreadMessageIds = messages
      .filter((msg) => !msg.is_read && msg.sender_id !== userId)
      .map((msg) => msg.message_id);

    if (unreadMessageIds.length > 0 && chatServiceRef.current) {
      chatServiceRef.current.markMessagesAsRead(chatId, unreadMessageIds);
    }
  }, [messages, chatId, userId]);

  // إرسال الرسالة
  const handleSend = useCallback(async () => {
    if (!input.trim() || !userId || !isComponentMounted) return;

    const messageText = input.trim();
    setInput("");

    try {
      await ChatService.sendMessage(chatId, userId, messageText, "text");
      requestAnimationFrame(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      });
    } catch (error) {
      console.error("Error sending message:", error);
      Alert.alert("خطأ", "فشل في إرسال الرسالة");
    }
  }, [input, chatId, userId, isComponentMounted]);

  const { confirmDelete } = useMessageHandlers(
    chatId ?? "",
    setMessages,
    setDeletingId,
    isComponentMounted
  );

  return {
    flatListRef,
    messages,
    input,
    isVoiceRecording,
    hasRecordingPermission,
    isLoading,
    deletingId,
    confirmDelete,
    partnerInfo,

    isComponentMounted,
    userId,
    handleInputChange,
    handleSend,
    startVoiceRecording,
    stopAndSendRecording,
  };
}
