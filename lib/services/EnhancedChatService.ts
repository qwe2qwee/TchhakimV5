import { Database } from "@/supaDb/types/supabase";
import NetInfo from "@react-native-community/netinfo";
import { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "../supabase";

interface MessageHandlers {
  onNewMessage: (
    message: Database["public"]["Tables"]["messages"]["Row"]
  ) => void;
  onMessageRead: (update: { messageId: string; isRead: boolean }) => void;
  onMessageUpdate: (
    message: Database["public"]["Tables"]["messages"]["Row"]
  ) => void;
  onMessageDelete: (messageId: string) => void;
}

type UserChannels = {
  messagesChannel: RealtimeChannel | null;
  chatIds: string[];
  handlers: MessageHandlers;
};

export class EnhancedChatService {
  private activeChannels = new Map<string, UserChannels>();
  private reconnectTimeouts = new Map<string, ReturnType<typeof setTimeout>>();
  private reconnectAttempts = new Map<string, number>();
  private readonly maxReconnectAttempts = 5;
  private readonly reconnectDelay = 2000;
  private currentUserId: string;
  private isOnline = true;
  private netInfoUnsubscribe?: () => void;
  private isDestroyed = false;

  constructor(supabaseUrl: string, supabaseKey: string, currentUserId: string) {
    this.currentUserId = currentUserId;
    this.initializeNetworkMonitoring();
  }

  private createMessagesChannel(
    chatIds: string[],
    handlers: MessageHandlers
  ): RealtimeChannel {
    const channel = supabase.channel(
      `messages-channel-${this.currentUserId}-${Date.now()}`
    );

    if (chatIds.length === 0) {
      return channel;
    }

    const chatFilter = `chat_id=in.(${chatIds.join(",")})`;

    channel
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: chatFilter,
        },
        (payload) => {
          if (this.isDestroyed) return;

          try {
            const message =
              payload.new as Database["public"]["Tables"]["messages"]["Row"];

            if (!message.message_id || !message.chat_id) {
              console.error("❌ Invalid message structure:", message);
              return;
            }

            handlers.onNewMessage(message);

            // Auto-mark messages as read if they're not from current user
            if (message.sender_id !== this.currentUserId && !message.is_read) {
              this.markMessagesAsRead(message.chat_id, [
                message.message_id,
              ]).catch((error) =>
                console.error("Failed to mark message as read:", error)
              );
            }
          } catch (error) {
            console.error("❌ Error handling new message:", error);
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "messages",
          filter: chatFilter,
        },
        (payload) => {
          if (this.isDestroyed) return;

          try {
            const message =
              payload.new as Database["public"]["Tables"]["messages"]["Row"];

            if (message.is_deleted) {
              handlers.onMessageDelete(message.message_id);
            } else if (payload.new.is_read !== payload.old?.is_read) {
              handlers.onMessageRead({
                messageId: message.message_id,
                isRead: message.is_read,
              });
            } else if (message.is_edited) {
              handlers.onMessageUpdate(message);
            }
          } catch (error) {
            console.error("❌ Error handling message update:", error);
          }
        }
      );

    return channel;
  }

  private setupChannelWithReconnect(channel: RealtimeChannel, userId: string) {
    channel.subscribe((status) => {
      if (this.isDestroyed) return;

      if (status === "SUBSCRIBED") {
        this.reconnectAttempts.delete(userId);
        this.cancelReconnectTimeout(userId);
      }

      if (status === "CHANNEL_ERROR") {
        this.scheduleReconnection(userId);
      }

      if (status === "CLOSED") {
        this.scheduleReconnection(userId);
      }

      if (status === "TIMED_OUT") {
        this.scheduleReconnection(userId);
      }
    });
  }

  public async testRealtimeConnection(): Promise<boolean> {
    if (this.isDestroyed || !this.isOnline) {
      return false;
    }

    try {
      const testChannel = supabase.channel(`test-${Date.now()}`);

      return new Promise((resolve) => {
        const timeout = setTimeout(() => {
          testChannel.unsubscribe();
          resolve(false);
        }, 5000);

        testChannel.subscribe((status) => {
          if (status === "SUBSCRIBED") {
            clearTimeout(timeout);
            testChannel.unsubscribe();
            resolve(true);
          } else if (status === "CHANNEL_ERROR" || status === "CLOSED") {
            clearTimeout(timeout);
            testChannel.unsubscribe();
            resolve(false);
          }
        });
      });
    } catch (error) {
      console.error("❌ Error testing realtime connection:", error);
      return false;
    }
  }

  subscribeToUserChatsRealtime(chatIds: string[], handlers: MessageHandlers) {
    // Clean up existing subscription first
    this.unsubscribeUser(this.currentUserId);

    if (this.isDestroyed) {
      return this.createNoOpSubscription();
    }

    if (!this.isOnline) {
      return this.createOfflineSubscription(chatIds, handlers);
    }

    // Validate chatIds
    const validChatIds = chatIds.filter((id) => id && typeof id === "string");
    if (validChatIds.length === 0) {
      return this.createNoOpSubscription();
    }

    // Create and subscribe to messages channel
    const messagesChannel = this.createMessagesChannel(validChatIds, handlers);
    this.setupChannelWithReconnect(messagesChannel, this.currentUserId);

    const userChannels: UserChannels = {
      messagesChannel,
      chatIds: validChatIds,
      handlers,
    };

    this.activeChannels.set(this.currentUserId, userChannels);

    return {
      unsubscribe: () => {
        this.unsubscribeUser(this.currentUserId);
      },
      updateChatIds: (newChatIds: string[]) => {
        this.updateUserChatIds(newChatIds);
      },
    };
  }

  public getDetailedStatus() {
    const status = {
      isDestroyed: this.isDestroyed,
      isOnline: this.isOnline,
      activeChannels: this.activeChannels.size,
      reconnectTimeouts: this.reconnectTimeouts.size,
      reconnectAttempts: Object.fromEntries(this.reconnectAttempts),
      channelDetails: [] as any[],
    };

    // Add channel details
    for (const [userId, userChannels] of this.activeChannels) {
      status.channelDetails.push({
        userId,
        chatIds: userChannels.chatIds,
        hasMessagesChannel: !!userChannels.messagesChannel,
        messagesChannelTopic: userChannels.messagesChannel?.topic,
      });
    }

    return status;
  }

  private initializeNetworkMonitoring() {
    this.netInfoUnsubscribe = NetInfo.addEventListener((state) => {
      if (this.isDestroyed) return;

      const wasOnline = this.isOnline;
      this.isOnline = state.isConnected ?? false;

      if (!this.isOnline && wasOnline) {
        this.handleNetworkDisconnect();
      } else if (this.isOnline && !wasOnline) {
        this.handleNetworkReconnect();
      }
    });
  }

  private handleNetworkDisconnect() {
    for (const userId of this.activeChannels.keys()) {
      this.closeUserChannels(userId, false);
      this.cancelReconnectTimeout(userId);
    }
  }

  private handleNetworkReconnect() {
    for (const userId of this.activeChannels.keys()) {
      this.scheduleReconnection(userId, 0);
    }
  }

  private createNoOpSubscription() {
    return {
      unsubscribe: () => {},
      updateChatIds: () => {},
    };
  }

  private createOfflineSubscription(
    chatIds: string[],
    handlers: MessageHandlers
  ) {
    const offlineChannels: UserChannels = {
      messagesChannel: null,
      chatIds,
      handlers,
    };

    this.activeChannels.set(this.currentUserId, offlineChannels);

    return {
      unsubscribe: () => {
        this.unsubscribeUser(this.currentUserId);
      },
      updateChatIds: (newChatIds: string[]) => {
        const userEntry = this.activeChannels.get(this.currentUserId);
        if (userEntry) {
          userEntry.chatIds = newChatIds;
        }
      },
    };
  }

  private scheduleReconnection(userId: string, baseAttempts?: number) {
    if (this.isDestroyed || !this.isOnline) return;

    const attempts = baseAttempts ?? this.reconnectAttempts.get(userId) ?? 0;

    if (attempts >= this.maxReconnectAttempts) {
      console.error(`Max reconnection attempts reached for user ${userId}`);
      return;
    }

    this.cancelReconnectTimeout(userId);

    const delay = this.reconnectDelay * Math.pow(2, attempts);

    const timeoutId = setTimeout(() => {
      if (this.isDestroyed || !this.isOnline) return;

      this.reconnectTimeouts.delete(userId);
      this.resubscribeUser(userId, attempts + 1);
    }, delay);

    this.reconnectTimeouts.set(userId, timeoutId);
  }

  private cancelReconnectTimeout(userId: string) {
    const timeoutId = this.reconnectTimeouts.get(userId);
    if (timeoutId) {
      clearTimeout(timeoutId);
      this.reconnectTimeouts.delete(userId);
    }
  }

  private async resubscribeUser(userId: string, attempts: number = 0) {
    if (this.isDestroyed || !this.isOnline) return;

    const userEntry = this.activeChannels.get(userId);
    if (!userEntry) return;

    this.reconnectAttempts.set(userId, attempts);

    this.closeUserChannels(userId, false);

    const messagesChannel = this.createMessagesChannel(
      userEntry.chatIds,
      userEntry.handlers
    );
    this.setupChannelWithReconnect(messagesChannel, userId);

    const newUserChannels: UserChannels = {
      messagesChannel,
      chatIds: userEntry.chatIds,
      handlers: userEntry.handlers,
    };

    this.activeChannels.set(userId, newUserChannels);
  }

  private updateUserChatIds(newChatIds: string[]) {
    if (this.isDestroyed) return;

    const userEntry = this.activeChannels.get(this.currentUserId);
    if (!userEntry) return;

    if (!this.isOnline) {
      userEntry.chatIds = newChatIds;
      return;
    }

    this.closeUserChannels(this.currentUserId, false);

    const messagesChannel = this.createMessagesChannel(
      newChatIds,
      userEntry.handlers
    );
    this.setupChannelWithReconnect(messagesChannel, this.currentUserId);

    const updatedUserChannels: UserChannels = {
      messagesChannel,
      chatIds: newChatIds,
      handlers: userEntry.handlers,
    };

    this.activeChannels.set(this.currentUserId, updatedUserChannels);
  }

  async markMessagesAsRead(chatId: string, messageIds: string[]) {
    if (this.isDestroyed) {
      return { error: new Error("Service is destroyed") };
    }

    try {
      const { error } = await supabase
        .from("messages")
        .update({ is_read: true })
        .in("message_id", messageIds)
        .eq("chat_id", chatId)
        .neq("sender_id", this.currentUserId);

      if (error) {
        console.error("Error marking messages as read:", error);
      }

      return { error };
    } catch (error) {
      console.error("Exception marking messages as read:", error);
      return { error };
    }
  }

  async getUnreadCount(chatId: string): Promise<number> {
    if (this.isDestroyed) {
      return 0;
    }

    try {
      const { count, error } = await supabase
        .from("messages")
        .select("*")
        .eq("chat_id", chatId)
        .eq("is_read", false)
        .neq("sender_id", this.currentUserId)
        .is("deleted_at", null);

      if (error) {
        console.error("Error getting unread count:", error);
        return 0;
      }

      return count || 0;
    } catch (error) {
      console.error("Exception getting unread count:", error);
      return 0;
    }
  }

  unsubscribeUser(userId: string) {
    this.closeUserChannels(userId, true);
    this.cancelReconnectTimeout(userId);
    this.reconnectAttempts.delete(userId);
  }

  private closeUserChannels(userId: string, removeFromMap: boolean = true) {
    const userEntry = this.activeChannels.get(userId);
    if (!userEntry) return;

    if (userEntry.messagesChannel) {
      try {
        userEntry.messagesChannel.unsubscribe();
      } catch (error) {
        console.error(`Error closing messages channel:`, error);
      }
    }

    if (removeFromMap) {
      this.activeChannels.delete(userId);
    } else {
      userEntry.messagesChannel = null;
    }
  }

  destroy() {
    if (this.isDestroyed) {
      return;
    }

    this.isDestroyed = true;

    // Cancel all reconnect timeouts
    for (const [userId, timeoutId] of this.reconnectTimeouts) {
      clearTimeout(timeoutId);
    }
    this.reconnectTimeouts.clear();

    // Unsubscribe from all active channels
    for (const userId of this.activeChannels.keys()) {
      this.closeUserChannels(userId, true);
    }
    this.activeChannels.clear();

    // Clear reconnect attempts
    this.reconnectAttempts.clear();

    // Cleanup network monitoring
    if (this.netInfoUnsubscribe) {
      try {
        this.netInfoUnsubscribe();
        this.netInfoUnsubscribe = undefined;
      } catch (error) {
        console.error("Error unsubscribing from network info:", error);
      }
    }
  }

  public isHealthy(): boolean {
    return !this.isDestroyed && this.isOnline;
  }

  public getStatus() {
    return {
      isDestroyed: this.isDestroyed,
      isOnline: this.isOnline,
      activeChannels: this.activeChannels.size,
      reconnectTimeouts: this.reconnectTimeouts.size,
      reconnectAttempts: Object.fromEntries(this.reconnectAttempts),
    };
  }
}
