import { MessageType } from "@/constants";
import { LocalMessage, RealtimeMessagePayload } from "@/types/chat-types";
import {
  ChatBatchUpdate,
  ChatStartResult,
  ChatSummary,
} from "@/types/ChatList";
import NetInfo from "@react-native-community/netinfo";
import uuid from "react-native-uuid";

import { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "../supabase";
import { OptimizedChatsStorage } from "./chat-storage";
import { OptimizedChatStorage } from "./ChatListStorage";

// Add concurrent operation locks to prevent race conditions
const activeChannels = new Map<string, RealtimeChannel>();
const operationLocks = new Map<string, Promise<any>>();
const SYNC_CONCURRENCY_LIMIT = 5;
const CLIENT_ID_BATCH_SIZE = 100;
export const MESSAGE_STATUS = {
  PENDING: "pending",
  SENT: "sent",
  FAILED: "failed",
} as const;
export type MessageStatus =
  (typeof MESSAGE_STATUS)[keyof typeof MESSAGE_STATUS];

// Pagination constants
const DEFAULT_PAGE_SIZE = 20;

export class ChatService {
  // =========================================
  // Chat Functions (Individual Chat Operations)
  // =========================================

  // مزامنة رسائل الـ "pending" و "failed" بشكل فعال
  static async syncOfflineMessages() {
    try {
      const netState = await NetInfo.fetch();
      if (!netState.isConnected) return;

      const chatIds = await OptimizedChatsStorage.getAllChatIds();
      const allMessagesToSync: Array<{
        chatId: string;
        message: LocalMessage;
      }> = [];

      // معالجة الدُفعات وتحديث الحالة المبدئية
      for (const chatId of chatIds) {
        const messages = await OptimizedChatsStorage.loadMessages(chatId);
        const pendingMessages = messages.filter(
          (msg) => msg.status === "pending" || msg.status === "failed"
        );

        // تحديث الحالة إلى "pending" في دفعة واحدة
        const updatedMessages = messages.map((msg) =>
          msg.status === "failed"
            ? { ...msg, status: "pending" as MessageStatus }
            : msg
        );

        if (pendingMessages.length > 0) {
          await OptimizedChatsStorage.saveMessagesWithLock(
            chatId,
            updatedMessages
          );
          pendingMessages.forEach((msg) => {
            allMessagesToSync.push({ chatId, message: msg });
          });
        }
      }

      if (allMessagesToSync.length === 0) return;

      // التحقق من وجود الرسائل على السيرفر في دفعات
      const clientIds = allMessagesToSync
        .map((item) => item.message.client_id)
        .filter(Boolean) as string[];

      const existingClientIds = new Set<string>();
      for (let i = 0; i < clientIds.length; i += CLIENT_ID_BATCH_SIZE) {
        const batch = clientIds.slice(i, i + CLIENT_ID_BATCH_SIZE);
        const { data } = await supabase
          .from("messages")
          .select("client_id")
          .in("client_id", batch);

        data?.forEach((item) => {
          if (item.client_id) existingClientIds.add(item.client_id);
        });
      }

      // معالجة المزامنة مع تحكم في التزامن
      const syncPromises: Array<Promise<void>> = [];
      for (const { chatId, message } of allMessagesToSync) {
        if (syncPromises.length >= SYNC_CONCURRENCY_LIMIT) {
          await Promise.race(syncPromises);
        }

        const promise = this.processSingleMessageSync(
          chatId,
          message,
          existingClientIds
        ).finally(() => {
          syncPromises.splice(syncPromises.indexOf(promise), 1);
        });

        syncPromises.push(promise);
      }
      await Promise.all(syncPromises);
    } catch (error) {
      console.error("Sync error:", error);
    }
  }

  private static async processSingleMessageSync(
    chatId: string,
    message: LocalMessage,
    existingClientIds: Set<string>
  ) {
    try {
      if (existingClientIds.has(message.client_id!)) {
        await OptimizedChatsStorage.editMessage(chatId, message.message_id, {
          status: "sent",
        });
        return;
      }

      const { data, error } = await supabase
        .from("messages")
        .insert({
          chat_id: message.chat_id,
          sender_id: message.sender_id,
          content: message.content,
          message_type: message.message_type,
          is_read: false,
          sent_at: message.sent_at,
          media_url: message.media_url,
          is_deleted: false,
          is_edited: false,
          client_id: message.client_id,
        })
        .select()
        .single();

      if (error) {
        if (error.code === "23505") {
          await OptimizedChatsStorage.editMessage(chatId, message.message_id, {
            status: "sent",
          });
          return;
        }
        throw error;
      }

      await OptimizedChatsStorage.editMessage(chatId, message.message_id, {
        ...data,
        status: "sent",
      });
    } catch (err) {
      console.error("Message sync failed:", message.message_id, err);
      await OptimizedChatsStorage.editMessage(chatId, message.message_id, {
        status: "failed",
      });
    }
  }

  static async loadMessagesFromServer(
    chat_id: string
  ): Promise<LocalMessage[]> {
    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .eq("chat_id", chat_id)
      .is("deleted_at", null)
      .order("sent_at", { ascending: true });

    if (error) {
      console.error("Failed to fetch messages:", error);
      return [];
    }
    return data as LocalMessage[];
  }

  // إرسال الرسائل مع تحسين الأداء
  static async sendMessage(
    chat_id: string,
    sender_id: string,
    content: string,
    message_type: MessageType = "text",
    client_id?: string,
    media_url?: string | null,
    localUri?: string | null, // ✅ الجديد هنا
    audio_duration?: number // ✅ أضف هذا
  ): Promise<LocalMessage> {
    const localId = client_id || `local-${uuid.v4()}`;
    const lockKey = `send-${localId}`;

    if (operationLocks.has(lockKey)) {
      return operationLocks.get(lockKey)!;
    }

    const operation = this.sendMessageInternal(
      chat_id,
      sender_id,
      content,
      message_type,
      localUri ?? null, // ✅
      localId,
      media_url ?? null, // ✅ تمرير media_url
      audio_duration ?? undefined // ✅ تمرير audio_duration,
    );

    operationLocks.set(lockKey, operation);

    try {
      return await operation;
    } finally {
      operationLocks.delete(lockKey);
    }
  }

  private static async sendMessageInternal(
    chat_id: string,
    sender_id: string,
    content: string,
    message_type: MessageType,
    localUri: string | null,
    localId: string,
    media_url: string | null,
    audio_duration?: number // ✅ أضف هذا
  ): Promise<LocalMessage> {
    const sent_at = new Date().toISOString();
    const pendingMessage: LocalMessage = {
      message_id: localId,
      client_id: localId,
      chat_id,
      sender_id,
      content,
      message_type,
      is_read: false,
      localUri: localUri ?? "",
      sent_at,
      media_url:
        message_type === "audio"
          ? JSON.stringify({
              audio_uri: localUri,
              audio_url: media_url,
              audio_duration,
            })
          : "",

      is_deleted: false,
      is_edited: false,
      status: "pending",
      timestamp: sent_at,
      audio_duration: audio_duration, // ✅ أضف هذه
    };

    await OptimizedChatsStorage.addMessage(chat_id, pendingMessage);

    try {
      const netState = await NetInfo.fetch();
      if (!netState.isConnected) throw new Error("offline");

      const { data, error } = await supabase
        .from("messages")
        .insert({
          chat_id,
          sender_id,
          content,
          message_type,
          is_read: false,
          sent_at,
          media_url:
            message_type === "audio"
              ? JSON.stringify({
                  audio_uri: localUri,
                  audio_url: media_url,
                  audio_duration,
                })
              : "",
          is_deleted: false,
          is_edited: false,
          client_id: localId,
        })
        .select()
        .single();

      if (error) {
        if (error.code === "23505") {
          return this.handleDuplicateMessage(chat_id, localId, pendingMessage);
        }
        throw error;
      }

      const sentMessage: LocalMessage = {
        ...pendingMessage,
        ...data,
        status: "sent",
      };
      await OptimizedChatsStorage.editMessage(chat_id, localId, sentMessage);
      return sentMessage;
    } catch (err) {
      await OptimizedChatsStorage.editMessage(chat_id, localId, {
        status: "failed",
      });
      return { ...pendingMessage, status: "failed" };
    }
  }

  private static async handleDuplicateMessage(
    chatId: string,
    messageId: string,
    originalMessage: LocalMessage
  ): Promise<LocalMessage> {
    const sentMessage: LocalMessage = {
      ...originalMessage,
      status: "sent",
    };
    await OptimizedChatsStorage.editMessage(chatId, messageId, sentMessage);
    return sentMessage;
  }

  // حذف الرسائل بشكل آمن
  static async deleteMessage(
    chat_id: string,
    message_id: string,
    deleteForEveryone: boolean = false
  ): Promise<boolean> {
    try {
      const netState = await NetInfo.fetch();
      if (netState.isConnected) {
        await supabase
          .from("messages")
          .update({
            is_deleted: true,
            deleted_at: new Date().toISOString(),
          })
          .eq("message_id", message_id);
      }

      await OptimizedChatsStorage.softDeleteMessage(chat_id, message_id);
      return true;
    } catch (error) {
      console.error("Delete failed:", error);
      return false;
    }
  }

  // استرجاع الرسائل مع دمج محلي/سيرفر
  static async getChatMessages(chat_id: string): Promise<LocalMessage[]> {
    const [localMessages, serverMessages] = await Promise.all([
      OptimizedChatsStorage.loadMessages(chat_id),
      this.loadMessagesFromServer(chat_id),
    ]);

    if (serverMessages.length > 0) {
      await OptimizedChatsStorage.saveMessagesWithLock(chat_id, serverMessages);
      return serverMessages;
    }
    return localMessages;
  }

  // تحديث حالة الرسالة
  static async updateMessage(chat_id: string, updatedMessage: LocalMessage) {
    await OptimizedChatsStorage.editMessage(
      chat_id,
      updatedMessage.message_id,
      updatedMessage
    );
  }

  // تحقق من وجود رسالة حسب client_id (لتفادي التكرار)
  static async checkMessageExists(client_id: string): Promise<boolean> {
    try {
      const { data } = await supabase
        .from("messages")
        .select("message_id")
        .eq("client_id", client_id)
        .single();
      return !!data;
    } catch {
      return false;
    }
  }

  // =========================================
  // ChatList Functions (Optimized Implementation)
  // =========================================

  static async restoreChatForUser(
    chat_id: string,
    user_id: string
  ): Promise<void> {
    try {
      console.log("♻️ Restoring chat:", chat_id, "for user:", user_id);

      // Direct update without fetching chat first
      const { error: updateError } = await supabase.rpc(
        "restore_chat_for_user",
        {
          chat_id_param: chat_id,
          user_id_param: user_id,
        }
      );

      if (updateError) {
        console.error("❌ Failed to restore chat:", updateError);
        return;
      }

      console.log("✅ Chat restored for user");
    } catch (err) {
      console.error("❌ Unexpected error in restoreChatForUser:", err);
    }
  }
  private static async applyServerUpdatesToCache(serverChats: ChatSummary[]) {
    const updates: ChatBatchUpdate = {
      upsert: [],
      remove: [],
    };

    const cachedChats = await OptimizedChatStorage.getAll();
    const cachedIds = new Set(cachedChats.map((c) => c.chat_id));

    // Find removed chats
    for (const cachedId of cachedIds) {
      if (!serverChats.some((c) => c.chat_id === cachedId)) {
        updates.remove!.push(cachedId);
      }
    }

    // Find updated/new chats
    for (const serverChat of serverChats) {
      const cachedChat = cachedChats.find(
        (c) => c.chat_id === serverChat.chat_id
      );

      if (
        !cachedChat ||
        (serverChat.last_message_time ?? "") >
          (cachedChat.last_message_time ?? "") ||
        serverChat.unread_count !== cachedChat.unread_count
      ) {
        updates.upsert!.push(serverChat);
      }
    }

    if (updates.upsert?.length || updates.remove?.length) {
      await OptimizedChatStorage.batchUpdate(updates);
    }
  }

  static async fetchUnreadCounts(
    user_id: string
  ): Promise<Record<string, number>> {
    try {
      const { data, error } = await supabase.rpc("get_unread_counts", {
        user_id_param: user_id,
      });

      if (error) throw error;

      const unreadMap: Record<string, number> = {};
      const updates: ChatBatchUpdate = { upsert: [] };

      if (Array.isArray(data)) {
        for (const item of data) {
          if (item?.chat_id && typeof item.unread_count === "number") {
            unreadMap[item.chat_id] = item.unread_count;

            updates.upsert!.push({
              chat_id: item.chat_id,
              unread_count: item.unread_count,
            } as ChatSummary);
          }
        }
      }

      // Batch update cache
      if (updates.upsert?.length) {
        await OptimizedChatStorage.batchUpdate(updates);
      }

      return unreadMap;
    } catch (error) {
      console.error("Failed to fetch unread counts:", error);
      return {};
    }
  }

  static async fetchChatsFromServer(
    user_id: string,
    page = 1,
    pageSize = DEFAULT_PAGE_SIZE
  ): Promise<{ chats: ChatSummary[]; hasMore: boolean; total: number }> {
    const offset = (page - 1) * pageSize;

    const { data, error } = await supabase.rpc("get_user_chats_paginated", {
      user_id_param: user_id,
      limit_param: pageSize,
      offset_param: offset,
    });

    if (error) {
      console.error("Failed to fetch chats from server:", error);
      return { chats: [], hasMore: false, total: 0 };
    }

    const result = typeof data === "string" ? JSON.parse(data) : data;

    const chats: ChatSummary[] = result.chats || [];
    const total: number = result.total || 0;
    const hasMore = offset + chats.length < total;

    return { chats, hasMore, total };
  }

  static async getChats(
    user_id: string,
    page = 1,
    pageSize = DEFAULT_PAGE_SIZE,
    forceRefresh = false
  ): Promise<{ chats: ChatSummary[]; hasMore: boolean; total: number }> {
    // Return cached version if available and not forcing refresh
    if (!forceRefresh && page === 1) {
      const cachedChats = await OptimizedChatStorage.getAll();
      if (cachedChats.length > 0) {
        return {
          chats: cachedChats,
          hasMore: true, // Conservative estimate
          total: cachedChats.length,
        };
      }
    }

    // Fetch from server
    const { chats, hasMore, total } = await this.fetchChatsFromServer(
      user_id,
      page,
      pageSize
    );

    // Smart cache update for first page
    if (page === 1) {
      await this.applyServerUpdatesToCache(chats);
    }
    // For subsequent pages, just append to existing cache
    else {
      const updates: ChatBatchUpdate = { upsert: chats };
      await OptimizedChatStorage.batchUpdate(updates);
    }

    return { chats, hasMore, total };
  }

  // تحديث محادثة معينة في التخزين المحلي

  // هل أقدر أحدث أجزاء معينة من chat ولا لازم أرسل الكائن كامل؟
  // نعم، يمكنك تحديث أجزاء معينة من كائن المحادثة في التخزين المحلي دون الحاجة لإرسال الكائن كاملًا.
  //نعم، تقدر تحدث أجزاء فقط من ChatSummary — ما يحتاج ترسل كل القيم، لأن upsert عندك ذكي ويستخدم الدمج (merge).

  static async updateChat(chat: ChatSummary) {
    await OptimizedChatStorage.upsert(chat);
  }

  static async deleteChatForUser(
    chat_id: string,
    user_id: string
  ): Promise<void> {
    try {
      console.log("🗑️ Deleting chat:", chat_id, "for user:", user_id);

      // 1. Fetch chat info
      const { data: chat, error } = await supabase
        .from("chats")
        .select("buyer_id, seller_id")
        .eq("chat_id", chat_id)
        .single();

      if (error || !chat) {
        console.error("❌ Failed to fetch chat:", error || "Chat not found");
        return;
      }

      const updates: Record<string, boolean> = {};

      if (chat.buyer_id === user_id) {
        updates.deleted_for_buyer = true;
      }
      if (chat.seller_id === user_id) {
        updates.deleted_for_seller = true;
      }

      if (Object.keys(updates).length === 0) {
        console.warn("⚠️ User is not participant in chat:", chat_id);
        return;
      }

      // 2. Apply update to Supabase
      const { error: updateError } = await supabase
        .from("chats")
        .update(updates)
        .eq("chat_id", chat_id);

      if (updateError) {
        console.error("❌ Failed to update chat deletion flags:", updateError);
        return;
      }

      console.log("✅ Chat marked as deleted in Supabase");

      // 3. Remove from local cache
      await OptimizedChatStorage.remove(chat_id);
      console.log("🧹 Chat removed from local cache");
    } catch (err) {
      console.error("❌ Unexpected error in deleteChatForUser:", err);
    }
  }

  static async clearChats() {
    await OptimizedChatStorage.clear();
  }

  static async startChat(
    productId: string,
    currentUserId: string,
    otherUserId: string,
    otherUserInfo?: { name?: string; image?: string }
  ): Promise<ChatStartResult> {
    try {
      const { data, error } = await supabase.rpc("get_or_create_chat", {
        buyer_id_param: currentUserId,
        seller_id_param: otherUserId,
        product_id_param: productId,
      });

      if (error) {
        if (error.message?.includes("yourself")) {
          return { success: false, error: "لا يمكنك مراسلة نفسك." };
        }
        console.log("❌ Failed to start chat:", error);

        return { success: false, error: "فشل بدء المحادثة." };
      }

      const result = typeof data === "string" ? JSON.parse(data) : data;
      const now = new Date().toISOString();

      const chatSummary: ChatSummary = {
        chat_id: result.chat_id,
        product_id: productId,
        buyer_id: result.buyer_id,
        seller_id: result.seller_id,
        unread_count: 0,
        created_at: result.created_at ?? now,
        last_message: "",
        last_message_time: result.last_message_time ?? now,
        other_full_name: otherUserInfo?.name ?? "",
        other_profile_image: otherUserInfo?.image ?? "",
        other_last_seen: "", // Initialize as empty
      };

      await OptimizedChatStorage.upsert(chatSummary);

      return { success: true, chatId: result.chat_id };
    } catch (err) {
      console.error("startChat failed:", err);
      return { success: false, error: "حدث خطأ أثناء بدء المحادثة." };
    }
  }

  // Optional: Periodic cache reconciliation
  static startCacheReconciliation(user_id: string, intervalMinutes = 5) {
    setInterval(async () => {
      try {
        const { chats } = await this.fetchChatsFromServer(user_id, 1, 100);
        await this.applyServerUpdatesToCache(chats);
      } catch (error) {
        console.error("Cache reconciliation failed:", error);
      }
    }, intervalMinutes * 60 * 1000);
  }

  static subscribeToUserChatsRealtime(
    chatIds: string[],
    userId: string,
    onNewMessage: (msg: RealtimeMessagePayload & { sender_id: string }) => void
  ) {
    if (!chatIds.length) return { unsubscribe: () => {} };

    const key = `user-chats-${userId}`;
    const existingChannel = activeChannels.get(key);
    if (existingChannel) {
      supabase.removeChannel(existingChannel);
      activeChannels.delete(key);
    }

    const channel = supabase
      .channel(key)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `chat_id=in.(${chatIds.map((id) => `'${id}'`).join(",")})`, // Ensure IDs are quoted
        },
        async (payload) => {
          const msg = payload.new as RealtimeMessagePayload & {
            sender_id: string;
          };
          if (msg.sender_id !== userId) {
            onNewMessage(msg);
          }
        }
      )
      .subscribe();

    activeChannels.set(key, channel);

    return {
      unsubscribe: () => {
        supabase.removeChannel(channel);
        activeChannels.delete(key);
      },
    };
  }

  ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
}
