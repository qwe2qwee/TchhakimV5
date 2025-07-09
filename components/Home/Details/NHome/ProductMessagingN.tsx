import { translationProductMessaging } from "@/constants/langs/ProductsLang";
import { useAuth } from "@/hooks/useAuth";
import { MessageService } from "@/lib/supabaseMessages";
import { useChatStore } from "@/stores/useChatStore";
import { useProductDetailsNStore } from "@/stores/usePradcutN";
import { Message, Thread } from "@/types/product";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";
import ChatView from "../messaging/ChatView";

export default function ProductMessaging() {
  const { user, lang: language } = useAuth();
  const { currentProduct, productId } = useProductDetailsNStore();
  const { setNewMessage, setSendMessage } = useChatStore();
  const [thread, setThread] = useState<Thread | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const isGuest = !user || user.isGuest;
  const processedMessages = useRef(new Set<string>());
  const isMountedRef = useRef(true);
  const messageIdsRef = useRef(new Set<string>());
  const isSendingRef = useRef(false);

  useEffect(() => {
    processedMessages.current.clear();
  }, [currentProduct?.id, user?.id]);

  // Load thread when component mounts
  useEffect(() => {
    if (!currentProduct?.id || !user?.id || isGuest) return;

    let subscription: any = null;
    isMountedRef.current = true;

    messageIdsRef.current.clear();

    const initThread = async () => {
      setLoading(true);
      try {
        const threadData = await MessageService.getThreadByProductId(
          currentProduct.id
        );

        if (threadData) {
          setThread(threadData);

          const fullThread = await MessageService.getThreadWithMessages(
            threadData.thread_id
          );
          if (fullThread?.messages) {
            setMessages(fullThread.messages);
            fullThread.messages.forEach((m) =>
              messageIdsRef.current.add(m.message_id)
            );
          }

          subscription = MessageService.subscribeToThreadMessages(
            threadData.thread_id,
            (newMsg) => {
              if (!isMountedRef.current) return;
              if (messageIdsRef.current.has(newMsg.message_id)) return;

              messageIdsRef.current.add(newMsg.message_id);
              setMessages((prev) => [...prev, newMsg]);
            }
          );
        } else {
          console.log("No thread found for this product");
        }
      } catch (err) {
        console.error("Failed to init thread", err);
      } finally {
        if (isMountedRef.current) setLoading(false);
      }
    };

    initThread();

    return () => {
      isMountedRef.current = false;
      if (subscription && typeof subscription.unsubscribe === "function") {
        subscription.unsubscribe();
      }
    };
  }, [currentProduct?.id, user?.id, isGuest]);

  const isProductOwner =
    !!user && !!currentProduct?.owner && user.id === currentProduct.owner.id;

  const sendMessageHandler = useCallback(async () => {
    if (!user?.id || !thread || isSendingRef.current) return;

    const { newMessage } = useChatStore.getState();
    const msgText = newMessage.trim();
    if (!msgText) return;

    setNewMessage("");
    isSendingRef.current = true;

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
    } finally {
      isSendingRef.current = false;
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
        messageIdsRef.current.delete(id); // <== حذف من الـ ref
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
            {translationProductMessaging.title[language]}
          </Text>
        </View>
        <View className="flex-1 justify-center items-center">
          <Text className="text-gray-500">
            {translationProductMessaging.loading[language]}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View className="mt-6 mx-4 flex bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <View className="p-4 border-b border-gray-100 bg-gray-50">
        <Text className="text-lg font-semibold text-gray-800">
          {translationProductMessaging.title[language]}
        </Text>
      </View>
      <ChatView
        messages={messages}
        userId={user?.id || ""}
        productOwnerId={
          isProductOwner ? user.id : currentProduct?.owner?.id ?? ""
        }
        updateMessage={updateMessage}
        deleteMessage={deleteMessage}
        language={language}
      />

      {isGuest && (
        <View className="p-4 bg-gray-100 mt-4 rounded-lg mx-4">
          <Text className="text-center text-gray-600">
            {translationProductMessaging.guestMessage[language]}
          </Text>
        </View>
      )}
    </View>
  );
}
