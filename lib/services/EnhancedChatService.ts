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

interface TypingHandlers {
  onTypingStart: (userId: string, chatId: string) => void;
  onTypingStop: (userId: string, chatId: string) => void;
}

interface PresenceHandlers {
  onPresenceUpdate: (presenceState: Map<string, any>) => void;
}

interface ChatEventHandlers
  extends MessageHandlers,
    TypingHandlers,
    PresenceHandlers {}

type UserChannels = {
  messagesChannel: RealtimeChannel | null;
  typingChannel: RealtimeChannel | null;
  presenceChannel: RealtimeChannel | null;
  chatIds: string[];
  handlers: ChatEventHandlers;
};

export class EnhancedChatService {
  private activeChannels = new Map<string, UserChannels>();
  private typingTimeouts = new Map<string, number | NodeJS.Timeout>();
  private reconnectTimeouts = new Map<string, ReturnType<typeof setTimeout>>();
  private reconnectAttempts = new Map<string, number>();
  private readonly maxReconnectAttempts = 5;
  private readonly baseDelay = 1000;
  private readonly typingTimeout = 3000;
  private readonly reconnectDelay = 2000;
  private currentUserId: string;
  private isOnline = true;
  private netInfoUnsubscribe?: () => void;
  private isDestroyed = false;

  constructor(supabaseUrl: string, supabaseKey: string, currentUserId: string) {
    this.currentUserId = currentUserId;
    this.initializeNetworkMonitoring();
  }

  // 1. تحسين createMessagesChannel
  private createMessagesChannel(
    chatIds: string[],
    handlers: MessageHandlers
  ): RealtimeChannel {
    const channel = supabase.channel(
      `messages-channel-${this.currentUserId}-${Date.now()}`
    );

    if (chatIds.length === 0) {
      console.warn("No chat IDs provided for subscription");
      return channel; // Return empty channel if no chat IDs
    }

    // ✅ تحسين الفلتر
    const chatFilter = `chat_id=in.(${chatIds.join(",")})`;
    console.log("📡 Enhanced chat filter:", chatFilter);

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
          console.log("🔥 RAW INSERT payload from Supabase Realtime:", payload);

          if (this.isDestroyed) return;

          try {
            const message =
              payload.new as Database["public"]["Tables"]["messages"]["Row"];

            // ✅ إضافة تحقق إضافي
            if (!message.message_id || !message.chat_id) {
              console.error("❌ Invalid message structure:", message);
              return;
            }

            console.log("✅ Processing new message:", {
              id: message.message_id,
              chat: message.chat_id,
              sender: message.sender_id,
              content: message.content?.substring(0, 50) + "...",
            });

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
          console.log("🔄 RAW UPDATE payload from Supabase Realtime:", payload);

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

  // 2. تحسين setupChannelWithReconnect
  private setupChannelWithReconnect(channel: RealtimeChannel, userId: string) {
    console.log(`🔗 Setting up channel with reconnect: ${channel.topic}`);

    channel.subscribe((status) => {
      if (this.isDestroyed) return;

      console.log(`📡 Channel ${channel.topic} status changed:`, status);

      if (status === "SUBSCRIBED") {
        console.log(`✅ Channel ${channel.topic} successfully subscribed`);
        // Reset reconnect attempts on successful subscription
        this.reconnectAttempts.delete(userId);
        this.cancelReconnectTimeout(userId);

        // Track presence after successful subscription to presence channel
        if (channel.topic.includes("presence")) {
          channel
            .track({
              userId: this.currentUserId,
              onlineAt: new Date().toISOString(),
            })
            .then(() => console.log("👥 Presence tracked successfully"))
            .catch((error) =>
              console.error("❌ Failed to track presence:", error)
            );
        }
      }

      if (status === "CHANNEL_ERROR") {
        console.error(
          `❌ Channel ${channel.topic} error, scheduling reconnection`
        );
        this.scheduleReconnection(userId);
      }

      if (status === "CLOSED") {
        console.warn(
          `🔌 Channel ${channel.topic} closed, scheduling reconnection`
        );
        this.scheduleReconnection(userId);
      }

      if (status === "TIMED_OUT") {
        console.warn(
          `⏰ Channel ${channel.topic} timed out, scheduling reconnection`
        );
        this.scheduleReconnection(userId);
      }
    });
  }

  // 3. إضافة دالة للتحقق من صحة الاتصال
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

  // 4. تحسين دالة subscribeToUserChatsRealtime
  subscribeToUserChatsRealtime(chatIds: string[], handlers: ChatEventHandlers) {
    console.log("🧩 Subscribing to chatIds:", chatIds);

    // تنظيف الاشتراك الموجود أولاً
    this.unsubscribeUser(this.currentUserId);

    if (this.isDestroyed) {
      console.warn("⚠️ Service is destroyed, cannot create new subscriptions");
      return this.createNoOpSubscription();
    }

    if (!this.isOnline) {
      console.warn("⚠️ Cannot subscribe to channels while offline");
      return this.createOfflineSubscription(chatIds, handlers);
    }

    // ✅ تحقق من صحة chatIds
    const validChatIds = chatIds.filter((id) => id && typeof id === "string");
    if (validChatIds.length === 0) {
      console.warn("⚠️ No valid chat IDs provided");
      return this.createNoOpSubscription();
    }

    console.log("✅ Creating channels for valid chat IDs:", validChatIds);

    // إنشاء القنوات والاشتراك فيها
    const channels = this.createAllChannels(validChatIds, handlers);
    this.activeChannels.set(this.currentUserId, channels);

    return {
      unsubscribe: () => {
        console.log("🔌 Unsubscribing user:", this.currentUserId);
        this.unsubscribeUser(this.currentUserId);
      },
      updateChatIds: (newChatIds: string[]) => {
        console.log("🔄 Updating chat IDs:", newChatIds);
        this.updateUserChatIds(newChatIds);
      },
      sendTypingIndicator: (chatId: string, isTyping: boolean) => {
        console.log("⌨️ Sending typing indicator:", { chatId, isTyping });
        this.handleTypingIndicator(chatId, isTyping);
      },
    };
  }

  // 5. إضافة دالة لفحص حالة الخدمة
  public getDetailedStatus() {
    const status = {
      isDestroyed: this.isDestroyed,
      isOnline: this.isOnline,
      activeChannels: this.activeChannels.size,
      typingTimeouts: this.typingTimeouts.size,
      reconnectTimeouts: this.reconnectTimeouts.size,
      reconnectAttempts: Object.fromEntries(this.reconnectAttempts),
      channelDetails: [] as any[],
    };

    // إضافة تفاصيل القنوات
    for (const [userId, userChannels] of this.activeChannels) {
      status.channelDetails.push({
        userId,
        chatIds: userChannels.chatIds,
        hasMessagesChannel: !!userChannels.messagesChannel,
        hasTypingChannel: !!userChannels.typingChannel,
        hasPresenceChannel: !!userChannels.presenceChannel,
        messagesChannelTopic: userChannels.messagesChannel?.topic,
        typingChannelTopic: userChannels.typingChannel?.topic,
        presenceChannelTopic: userChannels.presenceChannel?.topic,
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
        // Lost connection - close channels gracefully
        this.handleNetworkDisconnect();
      } else if (this.isOnline && !wasOnline) {
        // Regained connection - resubscribe
        this.handleNetworkReconnect();
      }
    });
  }

  private handleNetworkDisconnect() {
    console.log("Network disconnected - closing channels");
    for (const userId of this.activeChannels.keys()) {
      this.closeUserChannels(userId, false); // Don't remove from activeChannels
      this.cancelReconnectTimeout(userId);
    }
  }

  private handleNetworkReconnect() {
    console.log("Network reconnected - resubscribing channels");
    for (const userId of this.activeChannels.keys()) {
      this.scheduleReconnection(userId, 0); // Immediate reconnection
    }
  }

  private createNoOpSubscription() {
    return {
      unsubscribe: () => {},
      updateChatIds: () => {},
      sendTypingIndicator: () => {},
    };
  }

  private createOfflineSubscription(
    chatIds: string[],
    handlers: ChatEventHandlers
  ) {
    // Store the subscription details for when we come back online
    const offlineChannels: UserChannels = {
      messagesChannel: null,
      typingChannel: null,
      presenceChannel: null,
      chatIds,
      handlers,
    };

    this.activeChannels.set(this.currentUserId, offlineChannels);

    return {
      unsubscribe: () => {
        this.unsubscribeUser(this.currentUserId);
      },
      updateChatIds: (newChatIds: string[]) => {
        // Update stored chat IDs for when we come back online
        const userEntry = this.activeChannels.get(this.currentUserId);
        if (userEntry) {
          userEntry.chatIds = newChatIds;
        }
      },
      sendTypingIndicator: (chatId: string, isTyping: boolean) => {
        console.warn("Cannot send typing indicator while offline");
      },
    };
  }

  // Create all channels and subscribe them in one place
  private createAllChannels(
    chatIds: string[],
    handlers: ChatEventHandlers
  ): UserChannels {
    if (chatIds.length === 0) {
      console.warn("No chat IDs provided for subscription");
    }

    const messagesChannel = this.createMessagesChannel(chatIds, handlers);
    const typingChannel = this.createTypingChannel(chatIds, handlers);
    const presenceChannel = this.createPresenceChannel(chatIds, handlers);

    // Subscribe all channels with reconnect handling
    this.setupChannelWithReconnect(messagesChannel, this.currentUserId);
    this.setupChannelWithReconnect(typingChannel, this.currentUserId);
    this.setupChannelWithReconnect(presenceChannel, this.currentUserId);

    return {
      messagesChannel,
      typingChannel,
      presenceChannel,
      chatIds,
      handlers,
    };
  }

  // Public method for sending typing indicators
  public sendTypingIndicator(chatId: string, isTyping: boolean) {
    if (!this.isOnline || this.isDestroyed) {
      console.warn("Cannot send typing indicator while offline or destroyed");
      return;
    }

    this.handleTypingIndicator(chatId, isTyping);
  }

  private createTypingChannel(
    chatIds: string[],
    handlers: TypingHandlers
  ): RealtimeChannel {
    const channel = supabase.channel(
      `typing-channel-${this.currentUserId}-${Date.now()}`,
      {
        config: { broadcast: { ack: false, self: false } },
      }
    );

    chatIds.forEach((chatId) => {
      channel.on("broadcast", { event: `typing:${chatId}` }, ({ payload }) => {
        if (this.isDestroyed) return;

        try {
          if (payload.userId === this.currentUserId) return; // Ignore own typing events

          payload.isTyping
            ? handlers.onTypingStart(payload.userId, chatId)
            : handlers.onTypingStop(payload.userId, chatId);
        } catch (error) {
          console.error("Error handling typing indicator:", error);
        }
      });
    });

    return channel;
  }

  private createPresenceChannel(
    chatIds: string[],
    handlers: PresenceHandlers
  ): RealtimeChannel {
    const channel = supabase.channel(
      `presence-channel-${this.currentUserId}-${Date.now()}`,
      {
        config: { presence: { key: this.currentUserId } },
      }
    );

    channel
      .on("presence", { event: "sync" }, () => {
        if (this.isDestroyed) return;

        try {
          const state = new Map(Object.entries(channel.presenceState()));
          handlers.onPresenceUpdate(state);
        } catch (error) {
          console.error("Error handling presence sync:", error);
        }
      })
      .on("presence", { event: "join" }, ({ key, newPresences }) => {
        if (this.isDestroyed) return;

        try {
          const state = new Map(Object.entries(channel.presenceState()));
          handlers.onPresenceUpdate(state);
        } catch (error) {
          console.error("Error handling presence join:", error);
        }
      })
      .on("presence", { event: "leave" }, ({ key, leftPresences }) => {
        if (this.isDestroyed) return;

        try {
          const state = new Map(Object.entries(channel.presenceState()));
          handlers.onPresenceUpdate(state);
        } catch (error) {
          console.error("Error handling presence leave:", error);
        }
      });

    return channel;
  }

  private scheduleReconnection(userId: string, baseAttempts?: number) {
    if (this.isDestroyed || !this.isOnline) return;

    const attempts = baseAttempts ?? this.reconnectAttempts.get(userId) ?? 0;

    if (attempts >= this.maxReconnectAttempts) {
      console.error(`Max reconnection attempts reached for user ${userId}`);
      return;
    }

    // Cancel any existing reconnect timeout
    this.cancelReconnectTimeout(userId);

    const delay = this.reconnectDelay * Math.pow(2, attempts);
    console.log(
      `Scheduling reconnection for user ${userId} in ${delay}ms (attempt ${
        attempts + 1
      })`
    );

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

  private handleTypingIndicator(chatId: string, isTyping: boolean) {
    if (this.isDestroyed) return;

    const userEntry = this.activeChannels.get(this.currentUserId);
    if (!userEntry || !userEntry.typingChannel) {
      console.warn("No active typing channel found");
      return;
    }

    const key = `${chatId}-${this.currentUserId}`;
    const existingTimeout = this.typingTimeouts.get(key);

    if (existingTimeout) {
      clearTimeout(existingTimeout);
      this.typingTimeouts.delete(key);
    }

    if (isTyping) {
      const timeout = setTimeout(
        () => this.handleTypingIndicator(chatId, false),
        this.typingTimeout
      );
      this.typingTimeouts.set(key, timeout);
    }

    userEntry.typingChannel
      .send({
        type: "broadcast",
        event: `typing:${chatId}`,
        payload: { userId: this.currentUserId, chatId, isTyping },
      })
      .catch((error) =>
        console.error("Failed to send typing indicator:", error)
      );
  }

  private async resubscribeUser(userId: string, attempts: number = 0) {
    if (this.isDestroyed || !this.isOnline) return;

    const userEntry = this.activeChannels.get(userId);
    if (!userEntry) return;

    this.reconnectAttempts.set(userId, attempts);

    // Properly unsubscribe old channels before creating new ones
    this.closeUserChannels(userId, false);

    // Create new channels
    const newChannels = this.createAllChannels(
      userEntry.chatIds,
      userEntry.handlers
    );

    this.activeChannels.set(userId, newChannels);
  }

  private updateUserChatIds(newChatIds: string[]) {
    if (this.isDestroyed) return;

    const userEntry = this.activeChannels.get(this.currentUserId);
    if (!userEntry) return;

    if (!this.isOnline) {
      // Just update the stored chat IDs if offline
      userEntry.chatIds = newChatIds;
      return;
    }

    // Update presence with new chat IDs
    if (userEntry.presenceChannel) {
      const currentPresence =
        userEntry.presenceChannel.presenceState()[this.currentUserId];
      userEntry.presenceChannel
        .track({
          ...currentPresence,
          chatIds: newChatIds,
          updatedAt: new Date().toISOString(),
        })
        .catch((error) => console.error("Failed to update presence:", error));
    }

    // Properly unsubscribe old channels
    this.closeUserChannels(this.currentUserId, false);

    // Create new channels with updated chat IDs
    const newChannels = this.createAllChannels(newChatIds, userEntry.handlers);
    this.activeChannels.set(this.currentUserId, newChannels);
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
    this.cleanupUserTimeouts(userId);
    this.cancelReconnectTimeout(userId);
    this.reconnectAttempts.delete(userId);
  }

  private closeUserChannels(userId: string, removeFromMap: boolean = true) {
    const userEntry = this.activeChannels.get(userId);
    if (!userEntry) return;

    // Safely unsubscribe from channels
    const channels = [
      userEntry.messagesChannel,
      userEntry.typingChannel,
      userEntry.presenceChannel,
    ];

    channels.forEach((channel) => {
      if (channel) {
        try {
          // Unsubscribe from the channel
          channel.unsubscribe();
        } catch (error) {
          console.error(`Error closing channel ${channel.topic}:`, error);
        }
      }
    });

    if (removeFromMap) {
      this.activeChannels.delete(userId);
    } else {
      // Keep the entry but nullify the channels
      userEntry.messagesChannel = null;
      userEntry.typingChannel = null;
      userEntry.presenceChannel = null;
    }
  }

  private cleanupUserTimeouts(userId: string) {
    // Clean up typing timeouts
    const keysToDelete: string[] = [];
    for (const [key, timeout] of this.typingTimeouts) {
      if (key.endsWith(`-${userId}`)) {
        clearTimeout(timeout);
        keysToDelete.push(key);
      }
    }
    keysToDelete.forEach((key) => this.typingTimeouts.delete(key));
  }

  private handleChannelReconnection(userId: string) {
    if (!this.isOnline || this.isDestroyed) {
      console.log("Skipping reconnection - offline or destroyed");
      return;
    }

    this.scheduleReconnection(userId);
  }

  // Enhanced destroy method with proper cleanup
  destroy() {
    if (this.isDestroyed) {
      console.warn("Service already destroyed");
      return;
    }

    console.log("Starting EnhancedChatService destruction...");
    this.isDestroyed = true;

    // 1. Cancel all reconnect timeouts first
    for (const [userId, timeoutId] of this.reconnectTimeouts) {
      clearTimeout(timeoutId);
    }
    this.reconnectTimeouts.clear();

    // 2. Unsubscribe from all active channels
    for (const userId of this.activeChannels.keys()) {
      this.closeUserChannels(userId, true);
    }
    this.activeChannels.clear();

    // 3. Clear all typing timeouts
    for (const timeout of this.typingTimeouts.values()) {
      clearTimeout(timeout);
    }
    this.typingTimeouts.clear();

    // 4. Clear reconnect attempts
    this.reconnectAttempts.clear();

    // 5. Cleanup network monitoring
    if (this.netInfoUnsubscribe) {
      try {
        this.netInfoUnsubscribe();
        this.netInfoUnsubscribe = undefined;
      } catch (error) {
        console.error("Error unsubscribing from network info:", error);
      }
    }

    // 6. Final cleanup - remove any remaining references
    try {
      // Note: We don't destroy the Supabase client as it might be shared
      // this.supabase = null; // Uncomment if you want to nullify the reference
    } catch (error) {
      console.error("Error during final cleanup:", error);
    }

    console.log("EnhancedChatService destroyed successfully");
  }

  // Utility method to check if service is healthy
  public isHealthy(): boolean {
    return !this.isDestroyed && this.isOnline;
  }

  // Get current status for debugging
  public getStatus() {
    return {
      isDestroyed: this.isDestroyed,
      isOnline: this.isOnline,
      activeChannels: this.activeChannels.size,
      typingTimeouts: this.typingTimeouts.size,
      reconnectTimeouts: this.reconnectTimeouts.size,
      reconnectAttempts: Object.fromEntries(this.reconnectAttempts),
    };
  }
}
