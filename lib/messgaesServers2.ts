// MessageService.ts
import { ChatSummary, RealtimeMessagePayload } from "@/types/chats";
import Toast from "react-native-toast-message";
import { supabase } from "./supabase"; // your Supabase client

import * as FileSystem from "expo-file-system";

const CACHE_DIR = FileSystem.cacheDirectory + "chat_cache/";
const MAX_CACHED_MESSAGES = 200;

// Ensure cache directory exists
const ensureCacheDir = async () => {
  const dirInfo = await FileSystem.getInfoAsync(CACHE_DIR);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(CACHE_DIR, { intermediates: true });
  }
};
export class MessageService {
  /**
   * List chats the user participates in, with product title and other user info.
   * @param userId current user's ID
   * @returns array of chat summaries
   */

  /**
   * Get existing chat for productId between current user (buyer) and product owner (seller),
   * or create a new one if none exists.
   * @param productId UUID of the product
   * @param userId current user's ID (buyer)
   * @returns chatId string, or null on error / if user is product owner
   */

  /**
   * Send a message in a chat.
   * @param chatId UUID of the chat
   * @param senderId current user's ID
   * @param content message text
   * @param messageType optional type (default 'text')
   * @returns inserted message row or null on error
   */

  /**
   * Subscribe to new messages in a specific chat room using Supabase Realtime.
   * Automatically handles displaying and marking messages as read.
   * @param chatId UUID of the chat
   * @param currentUserId UUID of the current user (viewer)
   * @param onNewMessage Callback to handle the received message
   */

  /**
   * Fetch a chat’s messages along with sender info.
   * @param chatId UUID of the chat
   * @returns { messages: [...], chatInfo: {...} } or null on error
   */

  /**
   * Mark all messages in a chat as read (except those sent by the user).
   * @param chatId
   * @param userId current user's ID
   */

  // Update markMessagesAsRead to handle cache properly

  static async updateChatUnreadCount(chatId: string, unreadCount: number) {
    try {
      const cacheFile = `${CACHE_DIR}chats_cache.json`;
      const cacheInfo = await FileSystem.getInfoAsync(cacheFile);

      if (cacheInfo.exists) {
        const cacheContent = await FileSystem.readAsStringAsync(cacheFile);
        let chats = JSON.parse(cacheContent) || [];

        // Update the specific chat's unread count
        chats = chats.map((chat: ChatSummary) =>
          chat.chat_id === chatId
            ? { ...chat, unread_count: unreadCount }
            : chat
        );

        await FileSystem.writeAsStringAsync(cacheFile, JSON.stringify(chats));
      }
    } catch (error) {
      console.error("Error updating chat unread count:", error);
    }
  }
  static async markMessagesAsRead(chatId: string, messageIds: string[]) {
    if (messageIds.length === 0) return true;

    try {
      // Update database
      await supabase
        .from("messages")
        .update({ is_read: true })
        .in("message_id", messageIds);

      // Update cache directly
      const cacheFile = `${CACHE_DIR}${chatId}_messages.json`;
      const cacheInfo = await FileSystem.getInfoAsync(cacheFile);

      if (cacheInfo.exists) {
        const content = await FileSystem.readAsStringAsync(cacheFile);
        const messages = JSON.parse(content);

        const updated = messages.map((msg: any) =>
          messageIds.includes(msg.message_id) ? { ...msg, is_read: true } : msg
        );

        await FileSystem.writeAsStringAsync(cacheFile, JSON.stringify(updated));
      }

      return true;
    } catch (err) {
      console.error("Error marking messages as read:", err);
      return false;
    }
  }
  // Optimized cache update
  static async updateMessageInCache(chatId: string, updatedMessage: any) {
    const cacheFile = `${CACHE_DIR}${chatId}_messages.json`;

    try {
      const cacheInfo = await FileSystem.getInfoAsync(cacheFile);
      if (!cacheInfo.exists) return;

      const cacheContent = await FileSystem.readAsStringAsync(cacheFile);
      const messages = JSON.parse(cacheContent);

      // O(n) update - efficient for typical chat sizes
      const updatedMessages = messages.map((msg: any) =>
        msg.message_id === updatedMessage.message_id ? updatedMessage : msg
      );

      await FileSystem.writeAsStringAsync(
        cacheFile,
        JSON.stringify(updatedMessages)
      );
    } catch (error) {
      console.error("Error updating message in cache:", error);
    }
  }

  // Update read status in all caches
  private static async updateReadStatusInCaches(messageIds: string[]) {
    try {
      // Get all chat cache files
      const cacheFiles = await FileSystem.readDirectoryAsync(CACHE_DIR);
      const messageCacheFiles = cacheFiles.filter((file) =>
        file.endsWith("_messages.json")
      );

      // Update each cache
      for (const file of messageCacheFiles) {
        const chatId = file.split("_")[0];
        const cacheFile = `${CACHE_DIR}${file}`;

        try {
          const cacheContent = await FileSystem.readAsStringAsync(cacheFile);
          const messages = JSON.parse(cacheContent);

          const updatedMessages = messages.map((msg: any) =>
            messageIds.includes(msg.message_id)
              ? { ...msg, is_read: true }
              : msg
          );

          await FileSystem.writeAsStringAsync(
            cacheFile,
            JSON.stringify(updatedMessages),
            { encoding: FileSystem.EncodingType.UTF8 }
          );
        } catch (error) {
          console.error(`Error updating cache ${file}:`, error);
        }
      }
    } catch (error) {
      console.error("Error updating caches:", error);
    }
  }

  static async cacheMessages(chatId: string, messages: any[]) {
    await ensureCacheDir();
    const cacheFile = `${CACHE_DIR}${chatId}_messages.json`;

    try {
      // Keep only the most recent messages
      const messagesToCache = messages.slice(-MAX_CACHED_MESSAGES);
      await FileSystem.writeAsStringAsync(
        cacheFile,
        JSON.stringify(messagesToCache),
        { encoding: FileSystem.EncodingType.UTF8 }
      );
    } catch (error) {
      console.error("Error caching messages:", error);
    }
  }

  static subscribeToChatRoom(
    chatId: string,
    currentUserId: string,
    onNewMessage: (message: any) => void
  ) {
    return supabase
      .channel(`chat_${chatId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `chat_id=eq.${chatId}`,
        },
        async (payload) => {
          const message = payload.new;
          if (message.sender_id === currentUserId) return;

          // Add sender info
          const { data: sender } = await supabase
            .from("users")
            .select("full_name, profile_image")
            .eq("user_id", message.sender_id)
            .single();

          const fullMessage = {
            ...message,
            sender: {
              full_name: sender?.full_name || "Unknown",
              profile_image: sender?.profile_image || null,
            },
          };

          onNewMessage(fullMessage);
        }
      )
      .subscribe();
  }
  static subscribeToUserChatsRealtime(
    chatIds: string[],
    userId: string,
    callback: (message: RealtimeMessagePayload) => void
  ) {
    const channel = supabase.channel("user-chats-updates");

    // Subscribe to new messages
    if (chatIds.length > 0) {
      channel.on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `chat_id=in.(${chatIds.join(",")})`,
        },
        async (payload) => {
          const newMessage = payload.new as any;
          if (newMessage.sender_id !== userId) {
            callback({
              chat_id: newMessage.chat_id,
              content: newMessage.content,
              sent_at: newMessage.sent_at,
            });

            // Update chat list cache
            const cachedChats = await this.getCachedChatList(userId);
            interface CachedChat {
              chat_id: string;
              last_message: string;
              last_message_time: string;
              unread_count: number;
              [key: string]: any; // Allow extra fields for compatibility
            }

            interface NewMessage {
              chat_id: string;
              content: string;
              sent_at: string;
              [key: string]: any;
            }

            const updatedChats: ChatSummary[] = cachedChats.map((chat: any) => {
              if (chat.chat_id === (newMessage as NewMessage).chat_id) {
                return {
                  ...chat,
                  last_message: (newMessage as NewMessage).content,
                  last_message_time: (newMessage as NewMessage).sent_at,
                  unread_count: (chat.unread_count || 0) + 1,
                  product_id: chat.product_id,
                  other_user_id: chat.other_user_id,
                  other_full_name: chat.other_full_name,
                  other_profile_image: chat.other_profile_image,
                };
              }
              return {
                ...chat,
                product_id: chat.product_id,
                other_user_id: chat.other_user_id,
                other_full_name: chat.other_full_name,
                other_profile_image: chat.other_profile_image,
              };
            });
            await this.cacheChatList(userId, updatedChats);
          }
        }
      );
    }

    // Subscribe to new chats
    channel.on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "chats",
        filter: `buyer_id.eq.${userId},seller_id.eq.${userId}`,
      },
      async (payload) => {
        const newChat = payload.new;

        // Fetch full chat details
        const fullChat = await this.fetchChatDetails(newChat.chat_id, userId);

        if (fullChat) {
          callback({
            chat_id: newChat.chat_id,
            content: "New chat started",
            sent_at: new Date().toISOString(),
          });

          // Update chat list cache
          const cachedChats = await this.getCachedChatList(userId);
          await this.cacheChatList(userId, [fullChat, ...cachedChats]);
        }
      }
    );

    return channel.subscribe();
  }

  private static async fetchChatDetails(
    chatId: string,
    userId: string
  ): Promise<ChatSummary | null> {
    try {
      const { data, error } = await supabase
        .from("chats")
        .select(
          `chat_id, product_id, buyer_id, seller_id, 
         buyer:users!buyer_id(full_name, profile_image),
         seller:users!seller_id(full_name, profile_image)`
        )
        .eq("chat_id", chatId)
        .single();

      if (error || !data) return null;

      const isBuyer = data.buyer_id === userId;
      const otherUser = isBuyer ? data.seller : data.buyer;

      return {
        chat_id: chatId,
        product_id: data.product_id,
        other_user_id: isBuyer ? data.seller_id : data.buyer_id,
        other_full_name: otherUser?.[0]?.full_name || "",
        other_profile_image: otherUser?.[0]?.profile_image || null,
        last_message: "",
        last_message_time: new Date().toISOString(),
        unread_count: 0,
      };
    } catch (err) {
      console.error("Error fetching chat details:", err);
      return null;
    }
  }

  // Get cached messages for a chat
  static async getCachedMessages(chatId: string) {
    await ensureCacheDir();
    const cacheFile = `${CACHE_DIR}${chatId}_messages.json`;

    try {
      const cacheInfo = await FileSystem.getInfoAsync(cacheFile);
      if (cacheInfo.exists) {
        const cacheContent = await FileSystem.readAsStringAsync(cacheFile);
        return JSON.parse(cacheContent) || [];
      }
    } catch (error) {
      console.error("Error reading message cache:", error);
    }
    return [];
  }

  // Cache chat list
  static async cacheChatList(userId: string, chats: ChatSummary[]) {
    await ensureCacheDir();
    const cacheFile = `${CACHE_DIR}${userId}_chats.json`;

    try {
      await FileSystem.writeAsStringAsync(cacheFile, JSON.stringify(chats), {
        encoding: FileSystem.EncodingType.UTF8,
      });
    } catch (error) {
      console.error("Error caching chat list:", error);
    }
  }

  // Get cached chat list
  static async getCachedChatList(userId: string) {
    await ensureCacheDir();
    const cacheFile = `${CACHE_DIR}${userId}_chats.json`;

    try {
      const cacheInfo = await FileSystem.getInfoAsync(cacheFile);
      if (cacheInfo.exists) {
        const cacheContent = await FileSystem.readAsStringAsync(cacheFile);
        return JSON.parse(cacheContent) || [];
      }
    } catch (error) {
      console.error("Error reading chat cache:", error);
    }
    return [];
  }

  static async getOrCreateChat(
    productId: string,
    userId: string
  ): Promise<string | null> {
    try {
      // 1. Fetch product owner (seller)
      const { data: product, error: prodErr } = await supabase
        .from("products")
        .select("user_id")
        .eq("product_id", productId)
        .single();

      if (prodErr || !product) {
        console.error(
          prodErr ? "Error fetching product owner:" : "Product not found",
          prodErr
        );
        return null;
      }

      const sellerId = product.user_id;
      const buyerId = userId;

      // Prevent user from chatting with themselves
      if (sellerId === buyerId) {
        Toast.show({
          type: "error",
          text1: "Cannot chat on your own product.",
        });
        return null;
      }

      // 2. Check for ANY existing chat between these two users (regardless of product or roles)
      const { data: existingChat, error: selectErr } = await supabase
        .from("chats")
        .select("chat_id")
        // Check both possible role combinations
        .or(
          `and(buyer_id.eq.${buyerId},seller_id.eq.${sellerId}),and(buyer_id.eq.${sellerId},seller_id.eq.${buyerId})`
        )
        .order("created_at", { ascending: false }) // Get most recent chat
        .limit(1)
        .maybeSingle();

      if (selectErr) {
        console.error("Error checking existing chats:", selectErr);
        return null;
      }

      // 3. Reuse existing chat if found
      if (existingChat) {
        return existingChat.chat_id;
      }

      // 4. No existing chat found - create new one
      const { data: newChat, error: insertErr } = await supabase
        .from("chats")
        .insert({
          product_id: productId,
          buyer_id: buyerId,
          seller_id: sellerId,
        })
        .select("chat_id")
        .single();

      if (insertErr || !newChat) {
        console.error("Error creating new chat:", insertErr);
        return null;
      }

      return newChat.chat_id;
    } catch (err) {
      console.error("Unexpected error in getOrCreateChat:", err);
      return null;
    }
  }
  // Send message with optimized payload
  static async sendMessage(
    chatId: string,
    senderId: string,
    content: string,
    messageType: string = "text"
  ) {
    try {
      // Optimistic UI should handle adding the message immediately

      const { data, error } = await supabase
        .from("messages")
        .insert({
          chat_id: chatId,
          sender_id: senderId,
          content,
          message_type: messageType,
        })
        .select(
          `message_id, chat_id, sender_id, message_type, 
         content, is_read, sent_at`
        )
        .single();

      if (error || !data) {
        console.error("Error sending message:", error);
        return null;
      }

      if (data) {
        // Update cache with the final message
        await this.updateMessageInCache(chatId, data);
      }
      return data;
    } catch (err) {
      console.error("Unexpected error in sendMessage:", err);
      return null;
    }
  }

  static subscribeToChatMessages(
    chatId: string,
    callback: (message: {
      message_id: string;
      chat_id: string;
      sender_id: string;
      content: string;
      is_read: boolean;
      sent_at: string;
    }) => void
  ) {
    return supabase
      .channel(`chat-messages-${chatId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `chat_id=eq.${chatId}`,
        },
        (payload) => {
          callback(payload.new as any);
        }
      )
      .subscribe();
  }

  static async getUserChats(userId: string): Promise<ChatSummary[]> {
    try {
      // 1. Always try to get fresh unread counts first
      const unreadCounts = await this.fetchUnreadCounts(userId);

      // 2. Load from cache
      const cachedChats = await this.getCachedChatList(userId);

      // 3. Update cached chats with fresh unread counts
      const updatedCachedChats = cachedChats.map((chat: any) => ({
        ...chat,
        unread_count: unreadCounts.get(chat.chat_id) || 0,
      }));

      // 4. Return updated cache immediately
      this.fetchAndCacheUserChats(userId).catch(console.error);

      return updatedCachedChats;
    } catch (err) {
      console.error("Error in getUserChats:", err);
      // Fallback to full network fetch
      return this.fetchAndCacheUserChats(userId);
    }
  }

  private static async fetchUnreadCounts(
    userId: string
  ): Promise<Map<string, number>> {
    try {
      const { data, error } = await supabase.rpc("get_unread_counts", {
        user_id: userId,
      });

      if (error) throw error;

      return new Map(
        data.map((row: { chat_id: string; unread_count: number }) => [
          row.chat_id,
          row.unread_count,
        ])
      );
    } catch (error) {
      console.error("Error fetching unread counts:", error);
      return new Map();
    }
  }

  // Add this method to reset unread counts when messages are marked as read
  static async resetChatUnreadCount(chatId: string, userId: string) {
    try {
      // Update database
      await supabase
        .from("chats")
        .update({ unread_count: 0 })
        .eq("chat_id", chatId);

      // Update cache
      await this.updateChatUnreadCount(chatId, 0);
    } catch (error) {
      console.error("Error resetting chat unread count:", error);
    }
  }

  private static async fetchAndCacheUserChats(
    userId: string
  ): Promise<ChatSummary[]> {
    const chats = await this.fetchChatsFromNetwork(userId);

    // Cache the results for future use
    if (chats.length > 0) {
      await this.cacheChatList(userId, chats);
    }

    return chats;
  }

  // Fetch chats from the network (Supabase) - FIXED
  private static async fetchChatsFromNetwork(
    userId: string
  ): Promise<ChatSummary[]> {
    try {
      const { data, error } = await supabase
        .from("chats")
        .select(
          `
          chat_id, 
          product_id, 
          buyer_id, 
          seller_id,
          created_at,
          product:products!product_id(title),
          buyer:users!buyer_id(full_name, profile_image),
          seller:users!seller_id(full_name, profile_image)
        `
        )
        .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching chats from network:", error);
        return [];
      }

      if (!data || data.length === 0) return [];

      const chatIds = data.map((chat) => chat.chat_id);

      // Get last messages for all chats
      const { data: lastMessages, error: messagesError } = await supabase
        .from("messages")
        .select("chat_id, content, sent_at, sender_id, is_read")
        .in("chat_id", chatIds)
        .order("sent_at", { ascending: false });

      if (messagesError) {
        console.error("Error fetching last messages:", messagesError);
      }

      // Create a map of chat_id to last message
      const lastMessageMap = new Map();
      if (lastMessages) {
        for (const message of lastMessages) {
          if (!lastMessageMap.has(message.chat_id)) {
            lastMessageMap.set(message.chat_id, message);
          }
        }
      }

      // Get unread counts
      const { data: unreadMessages, error: unreadError } = await supabase
        .from("messages")
        .select("chat_id")
        .in("chat_id", chatIds)
        .eq("is_read", false)
        .neq("sender_id", userId);

      if (unreadError) {
        console.error("Error fetching unread counts:", unreadError);
      }

      // Aggregate unread counts per chat_id
      const unreadCountMap = new Map();
      if (unreadMessages) {
        for (const msg of unreadMessages) {
          unreadCountMap.set(
            msg.chat_id,
            (unreadCountMap.get(msg.chat_id) || 0) + 1
          );
        }
      }

      // Transform data into ChatSummary[]
      return data.map((chat) => {
        const isBuyer = chat.buyer_id === userId;
        const otherUser: any = isBuyer ? chat.seller : chat.buyer;
        const lastMessage = lastMessageMap.get(chat.chat_id);
        console.log(chat.seller);

        return {
          chat_id: chat.chat_id,
          product_id: chat.product_id,
          other_user_id: isBuyer ? chat.seller_id : chat.buyer_id,
          other_full_name: otherUser?.full_name || "Unknown User",
          other_profile_image: otherUser?.profile_image || null,
          last_message: lastMessage?.content || "",
          last_message_time: lastMessage?.sent_at || chat.created_at,
          unread_count: unreadCountMap.get(chat.chat_id) || 0,
        };
      });
    } catch (err) {
      console.error("Unexpected error in fetchChatsFromNetwork:", err);
      return [];
    }
  }
  static async getChatWithMessages(chatId: string) {
    try {
      const { data, error } = await supabase
        .from("chats")
        .select(
          `
          chat_id,
          product_id,
          buyer_id,
          seller_id,
          messages: messages!chat_id(
            message_id,
            sender_id,
            content,
            is_read,
            sent_at,
            sender:users!sender_id(full_name, profile_image)
          )
        `
        )
        .eq("chat_id", chatId)
        .order("sent_at", { ascending: true, foreignTable: "messages" })
        .single();

      if (error) throw error;

      return data;
    } catch (err) {
      console.error("Fetch error:", err);
      return null;
    }
  }

  // Mark entire chat as read
  static async markChatMessagesAsRead(chatId: string, userId: string) {
    try {
      const { error } = await supabase
        .from("messages")
        .update({ is_read: true })
        .eq("chat_id", chatId)
        .neq("sender_id", userId)
        .lt("sent_at", new Date().toISOString());

      return !error;
    } catch (err) {
      console.error("Error marking chat messages as read:", err);
      return false;
    }
  }
}
