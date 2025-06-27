// Enhanced Real-time Chat Service
import { RealtimeMessagePayload } from "@/types/chat-types";
import { supabase } from "../supabase";

// Types for different real-time events
export interface RealtimeEventHandlers {
  onNewMessage?: (msg: RealtimeMessagePayload & { sender_id: string }) => void;
  onMessageUpdated?: (
    msg: RealtimeMessagePayload & { sender_id: string }
  ) => void;
  onMessageDeleted?: (messageId: string, chatId: string) => void;
  onMessageRead?: (messageId: string, chatId: string, readBy: string) => void;
  onTyping?: (userId: string, chatId: string, isTyping: boolean) => void;
  onUserOnline?: (userId: string, isOnline: boolean) => void;
}

export interface RealtimeSubscription {
  unsubscribe: () => void;
  updateChatIds: (newChatIds: string[]) => void;
  sendTypingIndicator: (chatId: string, isTyping: boolean) => void;
}

class EnhancedChatService {
  private static activeChannels = new Map<string, any>();
  private static typingTimeouts = new Map<
    string,
    ReturnType<typeof setTimeout>
  >();

  static subscribeToUserChatsRealtime(
    chatIds: string[],
    userId: string,
    handlers: RealtimeEventHandlers
  ): RealtimeSubscription {
    if (!chatIds.length) {
      return {
        unsubscribe: () => {},
        updateChatIds: () => {},
        sendTypingIndicator: () => {},
      };
    }

    const key = `enhanced-user-chats-${userId}`;
    const existingChannel = this.activeChannels.get(key);

    if (existingChannel) {
      this.cleanupChannel(existingChannel);
      this.activeChannels.delete(key);
    }

    const channels = {
      messages: this.createMessagesChannel(chatIds, userId, handlers),
      typing: this.createTypingChannel(chatIds, userId, handlers),
      presence: this.createPresenceChannel(userId, handlers),
    };

    this.activeChannels.set(key, channels);

    return {
      unsubscribe: () => this.unsubscribeUser(key),
      updateChatIds: (newChatIds: string[]) => {
        this.subscribeToUserChatsRealtime(newChatIds, userId, handlers);
      },
      sendTypingIndicator: (chatId: string, isTyping: boolean) => {
        this.handleTypingIndicator(chatId, userId, isTyping);
      },
    };
  }

  private static cleanupChannel(channels: any) {
    channels.messages?.unsubscribe();
    channels.typing?.unsubscribe();
    channels.presence?.unsubscribe();
  }

  private static unsubscribeUser(key: string) {
    const channels = this.activeChannels.get(key);
    if (channels) {
      this.cleanupChannel(channels);
      this.activeChannels.delete(key);
    }

    // Clear typing timeouts
    this.typingTimeouts.forEach((timeout) => clearTimeout(timeout));
    this.typingTimeouts.clear();
  }

  private static createMessagesChannel(
    chatIds: string[],
    userId: string,
    handlers: RealtimeEventHandlers
  ) {
    const channelName = `messages-${userId}-${Date.now()}`;
    const chatIdSet = new Set(chatIds); // Use Set for O(1) lookups

    return supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "messages",
          filter: `chat_id=in.(${chatIds.map((id) => `"${id}"`).join(",")})`,
        },
        async (payload) => {
          const newMsg = payload.new as RealtimeMessagePayload & {
            sender_id: string;
          };
          const oldMsg = payload.old as RealtimeMessagePayload;

          // Fast exit for irrelevant chats
          if (!chatIdSet.has(newMsg.chat_id)) return;

          // Process based on event type
          switch (payload.eventType) {
            case "INSERT":
              if (newMsg.sender_id !== userId && handlers.onNewMessage) {
                handlers.onNewMessage(newMsg);
              }
              break;

            case "UPDATE":
              // Handle deletion
              if (!oldMsg.is_deleted && newMsg.is_deleted) {
                handlers.onMessageDeleted?.(newMsg.message_id, newMsg.chat_id);
                return;
              }

              // Handle read status
              if (oldMsg.is_read !== newMsg.is_read && handlers.onMessageRead) {
                handlers.onMessageRead(
                  newMsg.message_id,
                  newMsg.chat_id,
                  userId
                );
              }

              // Handle other updates
              handlers.onMessageUpdated?.(newMsg);
              break;
          }
        }
      )
      .subscribe();
  }

  private static createTypingChannel(
    chatIds: string[],
    userId: string,
    handlers: RealtimeEventHandlers
  ) {
    if (!handlers.onTyping) return null;

    const channelName = `typing-${userId}-${Date.now()}`;
    const chatIdSet = new Set(chatIds); // Use Set for O(1) lookups

    return supabase
      .channel(channelName)
      .on("broadcast", { event: "typing" }, (payload) => {
        const { user_id, chat_id, is_typing } = payload.payload;

        // Fast exit checks
        if (user_id === userId || !chatIdSet.has(chat_id)) return;

        handlers.onTyping?.(user_id, chat_id, is_typing);
      })
      .subscribe();
  }

  private static createPresenceChannel(
    userId: string,
    handlers: RealtimeEventHandlers
  ) {
    if (!handlers.onUserOnline) return null;

    const channelName = `presence-${userId}`;
    const channel = supabase.channel(channelName);

    return channel
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState();
        Object.values(state).forEach((presences: any) => {
          presences.forEach((presence: any) => {
            if (presence.user_id !== userId) {
              handlers.onUserOnline?.(presence.user_id, true);
            }
          });
        });
      })
      .on("presence", { event: "join" }, ({ newPresences }) => {
        newPresences.forEach((presence: any) => {
          if (presence.user_id !== userId) {
            handlers.onUserOnline?.(presence.user_id, true);
          }
        });
      })
      .on("presence", { event: "leave" }, ({ leftPresences }) => {
        leftPresences.forEach((presence: any) => {
          if (presence.user_id !== userId) {
            handlers.onUserOnline?.(presence.user_id, false);
          }
        });
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({
            user_id: userId,
            online_at: new Date().toISOString(),
          });
        }
      });
  }

  private static handleTypingIndicator(
    chatId: string,
    userId: string,
    isTyping: boolean
  ) {
    const key = `enhanced-user-chats-${userId}`;
    const channels = this.activeChannels.get(key);
    if (!channels?.typing) return;

    // Clear existing timeout
    const timeoutKey = `${userId}-${chatId}`;
    const existingTimeout = this.typingTimeouts.get(timeoutKey);
    if (existingTimeout) clearTimeout(existingTimeout);

    // Send typing indicator
    channels.typing.send({
      type: "broadcast",
      event: "typing",
      payload: {
        user_id: userId,
        chat_id: chatId,
        isTyping,
        timestamp: new Date().toISOString(),
      },
    });

    // Set new timeout if typing started
    if (isTyping) {
      const timeout = setTimeout(() => {
        this.handleTypingIndicator(chatId, userId, false);
        this.typingTimeouts.delete(timeoutKey);
      }, 3000);

      this.typingTimeouts.set(timeoutKey, timeout);
    }
  }

  // Optimized message read marker
  static async markMessagesAsRead(
    chatId: string,
    userId: string,
    messageIds: string[]
  ) {
    if (!messageIds.length) return true;

    try {
      const { error } = await supabase
        .from("messages")
        .update({ is_read: true })
        .in("message_id", messageIds)
        .eq("chat_id", chatId)
        .neq("sender_id", userId);

      return !error;
    } catch (error) {
      return false;
    }
  }

  // Optimized unread count query
  static async getUnreadCount(chatId: string, userId: string): Promise<number> {
    try {
      const { count, error } = await supabase
        .from("messages")
        .select("*", {
          count: "exact",
          head: true,
        })
        .match({
          chat_id: chatId,
          is_read: false,
          is_deleted: false,
        })
        .neq("sender_id", userId);

      return error ? 0 : count || 0;
    } catch (error) {
      return 0;
    }
  }
}

export default EnhancedChatService;
