import { MessageService } from "@/lib/supabaseMessages";
import { useAuthStore } from "@/stores/useAuthStore";
import { useChatStore } from "@/stores/useChatStore";
import { useProductDetailsStore } from "@/stores/useProductDetails";
import { Message, Thread } from "@/types/product";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";
import ChatView from "./messaging/ChatView";

export default function ProductMessaging() {
  const { user, lang: language } = useAuthStore();
  const { currentProduct } = useProductDetailsStore();
  const { setNewMessage, setSendMessage } = useChatStore();
  const [thread, setThread] = useState<Thread | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const isGuest = !user || user.isGuest;
  const processedMessages = useRef(new Set<string>());
  const isMountedRef = useRef(true);

  // Load thread when component mounts
  useEffect(() => {
    if (!currentProduct?.product_id || !user?.id || isGuest) return;

    let subscription: any = null;

    const initThread = async () => {
      setLoading(true);
      try {
        const threadData = await MessageService.getThreadByProductId(
          currentProduct.product_id
        );

        if (threadData) {
          setThread(threadData);

          const fullThread = await MessageService.getThreadWithMessages(
            threadData.thread_id
          );

          if (fullThread?.messages) {
            setMessages(fullThread.messages);
          }

          subscription = MessageService.subscribeToThreadMessages(
            threadData.thread_id,
            (newMsg) => {
              if (!isMountedRef.current) return;

              setMessages((prev) => {
                const exists = prev.some(
                  (msg) => msg.message_id === newMsg.message_id
                );
                return exists ? prev : [...prev, newMsg];
              });
            }
          );
        }
      } catch (err) {
        console.error("Failed to init thread", err);
      } finally {
        if (isMountedRef.current) {
          setLoading(false);
        }
      }
    };

    initThread();

    return () => {
      isMountedRef.current = false;
      subscription?.unsubscribe();
    };
  }, [currentProduct?.product_id, user?.id, isGuest]);

  const isProductOwner = user?.id === currentProduct?.user_id;

  // Create sendMessage handler
  const sendMessageHandler = useCallback(async () => {
    if (!user?.id || !thread) return;

    const { newMessage } = useChatStore.getState();
    const msgText = newMessage.trim();
    if (!msgText) return;

    setNewMessage("");

    try {
      const sent = await MessageService.sendMessage(
        thread.thread_id,
        user.id,
        msgText
      );

      if (!sent) {
        setNewMessage(msgText);
      }
    } catch (err) {
      console.error("Failed to send", err);
      setNewMessage(msgText);
    }
  }, [thread, user]);

  // Register sendMessage in Zustand
  useEffect(() => {
    setSendMessage(sendMessageHandler);
    return () => {
      setSendMessage(async () => {});
      setNewMessage("");
    };
  }, [sendMessageHandler]);

  const deleteMessage = async (id: string) => {
    try {
      const success = await MessageService.deleteMessage(id, user!.id);
      if (success) {
        setMessages((prev) => prev.filter((m) => m.message_id !== id));
      }
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  useEffect(() => {
    if (isGuest || !isProductOwner || !user || messages.length === 0) return;

    const unreadMessages = messages.filter(
      (m) =>
        !m.is_read &&
        m.sender_id !== user.id &&
        !processedMessages.current.has(m.message_id)
    );

    unreadMessages.forEach((msg) => {
      processedMessages.current.add(msg.message_id);
      MessageService.markMessagesAsRead(msg.message_id);
    });
  }, [messages, isProductOwner, user, isGuest]);

  const updateMessage = (id: string, oldText: string) => {
    // Placeholder for edit functionality
    console.log("Edit message:", id, oldText);
  };

  if (loading) {
    return (
      <View className="mt-6 mx-4 h-96 bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <View className="p-4 border-b border-gray-100 bg-gray-50">
          <Text className="text-lg font-semibold text-gray-800">
            {language === "ar" ? "محادثة حول المنتج" : "Product Conversation"}
          </Text>
        </View>
        <View className="flex-1 justify-center items-center">
          <Text className="text-gray-500">
            {language === "ar" ? "جارٍ التحميل..." : "Loading..."}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View className="mt-6 mx-4 flex bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <View className="p-4 border-b border-gray-100 bg-gray-50">
        <Text className="text-lg font-semibold text-gray-800">
          {language === "ar" ? "محادثة حول المنتج" : "Product Conversation"}
        </Text>
      </View>
      <ChatView
        messages={messages}
        userId={user?.id || ""}
        productOwnerId={currentProduct?.user_id || ""}
        updateMessage={updateMessage}
        deleteMessage={deleteMessage}
        language={language}
      />
      {isGuest && (
        <View className="p-4 bg-gray-100 mt-4 rounded-lg mx-4">
          <Text className="text-center text-gray-600">
            {language === "ar"
              ? "قم بتسجيل الدخول  للمشاركة في المحادثة حول هذا المنتج"
              : "Log in to participate in the conversation about this product"}
          </Text>
        </View>
      )}
    </View>
  );
}
