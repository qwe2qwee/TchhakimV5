import { MessageService } from "@/lib/supabaseMessages";
import { useAuthStore } from "@/stores/useAuthStore";
import { useProductDetailsStore } from "@/stores/useProductDetails";
import { Message, Thread } from "@/types/product";
import React, { useEffect, useState } from "react";
import { Alert, Text, View } from "react-native";
import ChatView from "./messaging/ChatView";

export default function ProductMessaging() {
  const { user, lang: language } = useAuthStore();
  const { currentProduct } = useProductDetailsStore();

  const [thread, setThread] = useState<Thread | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const canMessage =
    user && currentProduct && user.id !== currentProduct.user_id;

  // Load thread when component mounts
  useEffect(() => {
    if (currentProduct?.product_id && user?.id) {
      initThread();
    }
  }, [currentProduct?.product_id, user?.id]);

  const initThread = async () => {
    setLoading(true);
    try {
      const threadData = await MessageService.getThreadByProductId(
        currentProduct!.product_id
      );

      if (threadData) {
        setThread(threadData);

        const fullThread = await MessageService.getThreadWithMessages(
          threadData.thread_id
        );
        setMessages(fullThread?.messages || []);

        // subscribe to real-time
        const subscription = MessageService.subscribeToThreadMessages(
          threadData.thread_id,
          (msg) => setMessages((prev) => [...prev, msg])
        );

        return () => subscription.unsubscribe();
      }
    } catch (err) {
      console.error("Failed to init thread", err);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !user?.id || !thread) return;
    const msgText = newMessage.trim();
    setNewMessage("");

    try {
      const sent = await MessageService.sendMessage(
        thread.thread_id,
        user.id,
        msgText
      );
      if (sent) {
        setMessages((prev) => [
          ...prev,
          {
            ...sent,
            sender: { user_id: user.id, fullName: user.name || "You" },
          },
        ]);
      }
    } catch (err) {
      console.error("Failed to send", err);
      setNewMessage(msgText);
    }
  };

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

  return (
    <View className="mt-6 mx-4 h-96 bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <View className="p-4 border-b border-gray-100 bg-gray-50">
        <Text className="text-lg font-semibold text-gray-800">
          {language === "ar" ? "محادثة حول المنتج" : "Product Conversation"}
        </Text>
      </View>
      <ChatView
        messages={messages}
        userId={user.id}
        newMessage={newMessage}
        setNewMessage={setNewMessage}
        sendMessage={sendMessage}
        updateMessage={updateMessage}
        deleteMessage={deleteMessage}
        language={language}
      />
    </View>
  );
}
