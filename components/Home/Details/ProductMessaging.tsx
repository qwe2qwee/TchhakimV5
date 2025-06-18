import { MessageService } from "@/lib/supabaseMessages";
import { useAuthStore } from "@/stores/useAuthStore";
import { useChatStore } from "@/stores/useChatStore";
import { useProductDetailsStore } from "@/stores/useProductDetails";
import { Message, Thread } from "@/types/product";
import React, { useCallback, useEffect, useState } from "react";
import { Alert, Text, View } from "react-native";
import ChatView from "./messaging/ChatView";

export default function ProductMessaging() {
  const { user, lang: language } = useAuthStore();
  const { currentProduct } = useProductDetailsStore();
  // Get Zustand store methods
  const { setNewMessage, setSendMessage } = useChatStore();

  const [thread, setThread] = useState<Thread | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  const canMessage =
    user && currentProduct && user.id !== currentProduct.user_id;

  // Load thread when component mounts
  useEffect(() => {
    if (!currentProduct?.product_id || !user?.id) return;

    let subscription: any = null;

    const initThread = async () => {
      setLoading(true);
      try {
        // First get the basic thread data
        const threadData = await MessageService.getThreadByProductId(
          currentProduct.product_id
        );

        if (threadData) {
          setThread(threadData);

          // Get full thread with messages
          const fullThread = await MessageService.getThreadWithMessages(
            threadData.thread_id
          );

          if (fullThread?.messages) {
            setMessages(fullThread.messages);
          }

          // Set up real-time subscription
          subscription = MessageService.subscribeToThreadMessages(
            threadData.thread_id,
            (newMsg) => {
              setMessages((prev) => {
                // Avoid duplicates by checking if message already exists
                const exists = prev.some(
                  (msg) => msg.message_id === newMsg.message_id
                );
                if (exists) return prev;
                return [...prev, newMsg];
              });
            }
          );
        }
      } catch (err) {
        console.error("Failed to init thread", err);
      } finally {
        setLoading(false);
      }
    };

    initThread();

    // Cleanup subscription on unmount or dependency change
    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, [currentProduct?.product_id, user?.id]);

  // Initialize sendMessage in Zustand
  useEffect(() => {
    // Cleanup on unmount
    return () => {
      setSendMessage(async () => {});
      setNewMessage("");
    };
  }, []);
  // const sendMessage = async () => {
  //   if (!newMessage.trim() || !user?.id || !thread) return;

  //   const msgText = newMessage.trim();
  //   setNewMessage("");

  //   try {
  //     const sent = await MessageService.sendMessage(
  //       thread.thread_id,
  //       user.id,
  //       msgText
  //     );

  //     // Don't manually add to messages - let real-time subscription handle it
  //     // This prevents duplicates when the subscription fires
  //     if (!sent) {
  //       // If sending failed, restore the message text
  //       setNewMessage(msgText);
  //     }
  //   } catch (err) {
  //     console.error("Failed to send", err);
  //     setNewMessage(msgText);
  //   }
  // };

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

  const updateMessage = async (id: string, oldText: string) => {
    Alert.prompt(
      language === "ar" ? "تعديل الرسالة" : "Edit Message",
      "",
      [
        { text: language === "ar" ? "إلغاء" : "Cancel", style: "cancel" },
        {
          text: language === "ar" ? "حفظ" : "Save",
          onPress: async (newText) => {
            if (!newText || newText.trim() === oldText) return;
            try {
              const updated = await MessageService.updateMessage(
                id,
                user!.id,
                newText.trim()
              );
              if (updated) {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.message_id === id ? { ...m, message: updated.message } : m
                  )
                );
              }
            } catch (err) {
              console.error("Update failed", err);
            }
          },
        },
      ],
      "plain-text",
      oldText
    );
  };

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

  if (!user) {
    return (
      <View className="p-4 bg-gray-100 mt-4 rounded-lg mx-4">
        <Text className="text-center text-gray-600">
          {language === "ar"
            ? "قم بتسجيل الدخول لبدء محادثة حول هذا المنتج"
            : "Please log in to start messaging about this product"}
        </Text>
      </View>
    );
  }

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
        userId={user.id}
        updateMessage={updateMessage}
        deleteMessage={deleteMessage}
        language={language}
      />
    </View>
  );
}
