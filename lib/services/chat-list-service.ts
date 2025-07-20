import { RealtimeMessagePayload } from "@/types/chat-types";
import {
  ChatBatchUpdate,
  ChatStartResult,
  ChatSummary,
} from "@/types/ChatList";

import { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "../supabase";
import { OptimizedChatStorage } from "./ChatListStorage";

const activeChannels = new Map<string, RealtimeChannel>();
export const MESSAGE_STATUS = {
  PENDING: "pending",
  SENT: "sent",
  FAILED: "failed",
} as const;
export type MessageStatus =
  (typeof MESSAGE_STATUS)[keyof typeof MESSAGE_STATUS];

const DEFAULT_PAGE_SIZE = 20;

export class ChatService {
  private static inProgressFetches = new Map<string, Promise<any>>();

  static async restoreChatForUser(
    chat_id: string,
    user_id: string
  ): Promise<void> {
    try {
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

    const cachedMap = await OptimizedChatStorage.getMap();
    const serverIds = new Set(serverChats.map((c) => c.chat_id));

    for (const cachedId of cachedMap.keys()) {
      if (!serverIds.has(cachedId)) {
        updates.remove!.push(cachedId);
      }
    }

    for (const serverChat of serverChats) {
      const cachedChat = cachedMap.get(serverChat.chat_id);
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
    const key = `${user_id}-${page}`;
    if (this.inProgressFetches.has(key)) {
      return this.inProgressFetches.get(key)!;
    }

    const task = (async () => {
      if (!forceRefresh && page === 1) {
        const cachedChats = await OptimizedChatStorage.getAll();
        if (cachedChats.length > 0) {
          return {
            chats: cachedChats,
            hasMore: true,
            total: cachedChats.length,
          };
        }
      }

      const { chats, hasMore, total } = await this.fetchChatsFromServer(
        user_id,
        page,
        pageSize
      );

      if (page === 1) {
        await this.applyServerUpdatesToCache(chats);
      } else {
        await OptimizedChatStorage.batchUpdate({ upsert: chats });
      }

      return { chats, hasMore, total };
    })();

    this.inProgressFetches.set(key, task);
    const result = await task;
    this.inProgressFetches.delete(key);
    return result;
  }

  static async updateChat(chat: ChatSummary) {
    await OptimizedChatStorage.upsert(chat);
  }

  static async deleteChatForUser(
    chat_id: string,
    user_id: string
  ): Promise<void> {
    try {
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

      const { error: updateError } = await supabase
        .from("chats")
        .update(updates)
        .eq("chat_id", chat_id);

      if (updateError) {
        console.error("❌ Failed to update chat deletion flags:", updateError);
        return;
      }

      await OptimizedChatStorage.remove(chat_id);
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
        other_last_seen: "",
      };

      await OptimizedChatStorage.upsert(chatSummary);

      return { success: true, chatId: result.chat_id };
    } catch (err) {
      console.error("startChat failed:", err);
      return { success: false, error: "حدث خطأ أثناء بدء المحادثة." };
    }
  }

  static cacheReconciliationIntervalId: number | null = null;

  static startCacheReconciliation(user_id: string, intervalMinutes = 5) {
    if (this.cacheReconciliationIntervalId) {
      clearInterval(this.cacheReconciliationIntervalId);
    }

    this.cacheReconciliationIntervalId = setInterval(async () => {
      try {
        const { chats } = await this.fetchChatsFromServer(user_id, 1, 100);
        await this.applyServerUpdatesToCache(chats);
      } catch (error) {
        console.error("Cache reconciliation failed:", error);
      }
    }, intervalMinutes * 60 * 1000);
  }

  static stopCacheReconciliation() {
    if (this.cacheReconciliationIntervalId) {
      clearInterval(this.cacheReconciliationIntervalId);
      this.cacheReconciliationIntervalId = null;
    }
  }

  static async getChatPartnerInfo(chatId: string): Promise<{
    name: string;
    image: string;
    lastSeen: string | null;
  } | null> {
    const chat = await OptimizedChatStorage.getById(chatId);
    if (!chat) return null;

    return {
      name: chat.other_full_name ?? "",
      image: chat.other_profile_image ?? "",
      lastSeen: chat.other_last_seen ?? null,
    };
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
        },
        async (payload) => {
          const msg = payload.new as RealtimeMessagePayload & {
            sender_id: string;
            chat_id: string;
          };

          // ✅ فلترة يدوية بدل filterString
          if (chatIds.includes(msg.chat_id) && msg.sender_id !== userId) {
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
}
