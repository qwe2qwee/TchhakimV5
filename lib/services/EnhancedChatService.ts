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
  isPollingActive: boolean;
  lastMessageTimestamp?: string;
};

type ConnectionMode = "realtime" | "polling" | "offline";

export class EnhancedChatService {
  private activeChannels = new Map<string, UserChannels>();
  private reconnectTimeouts = new Map<string, ReturnType<typeof setTimeout>>();
  private reconnectAttempts = new Map<string, number>();
  private pollingIntervals = new Map<string, ReturnType<typeof setTimeout>>();
  private readonly maxReconnectAttempts = 5;
  private readonly reconnectDelay = 2000;
  private readonly pollingInterval = 3000; // 3 seconds polling
  private currentUserId: string;
  private isOnline = true;
  private netInfoUnsubscribe?: () => void;
  private isDestroyed = false;
  private connectionMode: ConnectionMode = "realtime";
  private connectionFailureCount = 0;
  private readonly maxConnectionFailures = 3;

  constructor(supabaseUrl: string, supabaseKey: string, currentUserId: string) {
    this.currentUserId = currentUserId;
    this.initializeNetworkMonitoring();
  }

  private createSingleMessagesChannel(
    chatIds: string[],
    handlers: MessageHandlers
  ): RealtimeChannel {
    // إصلاح: استخدام اسم قناة فريد لتجنب التضارب
    const channel = supabase.channel(
      `user-messages-${this.currentUserId}-${Date.now()}`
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

            // تحديث آخر timestamp
            this.updateLastMessageTimestamp(message.sent_at);
            handlers.onNewMessage(message);

            // إصلاح: تبسيط عملية تحديد الرسالة كمقروءة
            if (message.sender_id !== this.currentUserId && !message.is_read) {
              // إزالة التأخير المعقد واستخدام الطريقة المباشرة
              this.markMessagesAsRead(message.chat_id, [
                message.message_id,
              ]).catch((error) =>
                console.error("Failed to mark message as read:", error)
              );
            }

            // إعادة تشغيل العداد في حالة نجاح الاتصال
            this.connectionFailureCount = 0;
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
              this.updateLastMessageTimestamp(
                message.updated_at || message.sent_at
              );
              handlers.onMessageUpdate(message);
            }
          } catch (error) {
            console.error("❌ Error handling message update:", error);
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "messages",
          filter: chatFilter,
        },
        (payload) => {
          if (this.isDestroyed) return;

          try {
            const messageId = (payload.old as any)?.message_id;
            if (messageId) {
              handlers.onMessageDelete(messageId);
            }
          } catch (error) {
            console.error("❌ Error handling message delete:", error);
          }
        }
      );

    return channel;
  }

  private updateLastMessageTimestamp(timestamp: string) {
    const userEntry = this.activeChannels.get(this.currentUserId);
    if (userEntry) {
      userEntry.lastMessageTimestamp = timestamp;
    }
  }

  private setupChannelWithReconnect(channel: RealtimeChannel, userId: string) {
    channel.subscribe((status) => {
      if (this.isDestroyed) return;

      console.log(`🔄 Channel status for ${userId}: ${status}`);

      if (status === "SUBSCRIBED") {
        this.reconnectAttempts.delete(userId);
        this.cancelReconnectTimeout(userId);
        this.connectionFailureCount = 0;
        this.connectionMode = "realtime";
        console.log(`✅ Realtime connection established for ${userId}`);
      }

      if (status === "CHANNEL_ERROR") {
        this.connectionFailureCount++;
        console.error(
          `❌ Channel error for ${userId} (failure ${this.connectionFailureCount})`
        );

        if (this.connectionFailureCount >= this.maxConnectionFailures) {
          console.log(`🔄 Switching to polling mode for ${userId}`);
          this.switchToPollingMode(userId);
        } else {
          this.scheduleReconnection(userId);
        }
      }

      if (status === "CLOSED") {
        this.scheduleReconnection(userId);
      }

      if (status === "TIMED_OUT") {
        this.connectionFailureCount++;
        if (this.connectionFailureCount >= this.maxConnectionFailures) {
          this.switchToPollingMode(userId);
        } else {
          this.scheduleReconnection(userId);
        }
      }
    });
  }

  private switchToPollingMode(userId: string) {
    const userEntry = this.activeChannels.get(userId);
    if (!userEntry || userEntry.isPollingActive) return;

    console.log(`🔄 Switching to polling mode for user ${userId}`);
    this.connectionMode = "polling";

    // إيقاف الـ realtime channel
    if (userEntry.messagesChannel) {
      try {
        userEntry.messagesChannel.unsubscribe();
      } catch (error) {
        console.error("Error unsubscribing from channel:", error);
      }
      userEntry.messagesChannel = null;
    }

    // بدء الـ polling
    this.startPolling(userId, userEntry.chatIds, userEntry.handlers);
    userEntry.isPollingActive = true;
  }

  private startPolling(
    userId: string,
    chatIds: string[],
    handlers: MessageHandlers
  ) {
    if (this.pollingIntervals.has(userId)) {
      clearInterval(this.pollingIntervals.get(userId)!);
    }

    const userEntry = this.activeChannels.get(userId);
    const lastTimestamp = userEntry?.lastMessageTimestamp;

    const poll = async () => {
      if (this.isDestroyed || !this.isOnline) return;

      try {
        let query = supabase
          .from("messages")
          .select("*")
          .in("chat_id", chatIds)
          .order("created_at", { ascending: false })
          .limit(50);

        // جلب الرسائل الجديدة فقط بعد آخر timestamp
        if (lastTimestamp) {
          query = query.gt("created_at", lastTimestamp);
        }

        const { data, error } = await query;

        if (error) {
          console.error("❌ Polling error:", error);
          return;
        }

        if (data && data.length > 0) {
          // معالجة الرسائل من الأقدم للأحدث
          const messages = data.reverse();

          for (const message of messages) {
            handlers.onNewMessage(
              message as Database["public"]["Tables"]["messages"]["Row"]
            );

            // تحديث آخر timestamp
            this.updateLastMessageTimestamp(message.created_at);

            // Auto-mark as read - مبسط
            if (message.sender_id !== this.currentUserId && !message.is_read) {
              await this.markMessagesAsRead(message.chat_id, [
                message.message_id,
              ]);
            }
          }
        }
      } catch (error) {
        console.error("❌ Polling exception:", error);
      }
    };

    // تشغيل polling فوراً ثم كل فترة
    poll();
    const intervalId = setInterval(poll, this.pollingInterval);
    this.pollingIntervals.set(userId, intervalId);

    console.log(
      `✅ Polling started for user ${userId} (${this.pollingInterval}ms interval)`
    );
  }

  private stopPolling(userId: string) {
    if (this.pollingIntervals.has(userId)) {
      clearInterval(this.pollingIntervals.get(userId)!);
      this.pollingIntervals.delete(userId);

      const userEntry = this.activeChannels.get(userId);
      if (userEntry) {
        userEntry.isPollingActive = false;
      }

      console.log(`🛑 Polling stopped for user ${userId}`);
    }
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

    // محاولة الاتصال بـ realtime أولاً
    if (
      this.connectionMode === "realtime" &&
      this.connectionFailureCount < this.maxConnectionFailures
    ) {
      const messagesChannel = this.createSingleMessagesChannel(
        validChatIds,
        handlers
      );
      this.setupChannelWithReconnect(messagesChannel, this.currentUserId);

      const userChannels: UserChannels = {
        messagesChannel,
        chatIds: validChatIds,
        handlers,
        isPollingActive: false,
      };

      this.activeChannels.set(this.currentUserId, userChannels);
    } else {
      // التبديل مباشرة إلى polling
      this.connectionMode = "polling";
      const userChannels: UserChannels = {
        messagesChannel: null,
        chatIds: validChatIds,
        handlers,
        isPollingActive: false,
      };

      this.activeChannels.set(this.currentUserId, userChannels);
      this.startPolling(this.currentUserId, validChatIds, handlers);
      userChannels.isPollingActive = true;
    }

    return {
      unsubscribe: () => {
        this.unsubscribeUser(this.currentUserId);
      },
      updateChatIds: (newChatIds: string[]) => {
        this.updateUserChatIds(newChatIds);
      },
      getCurrentMode: () => this.connectionMode,
      forcePollingMode: () => {
        this.switchToPollingMode(this.currentUserId);
      },
      tryRealtimeMode: async () => {
        await this.tryRealtimeMode();
      },
    };
  }

  private async tryRealtimeMode() {
    if (this.connectionMode === "realtime" || !this.isOnline) return;

    const canConnect = await this.testRealtimeConnection();
    if (canConnect) {
      console.log("🔄 Attempting to switch back to realtime mode");
      this.connectionFailureCount = 0;
      this.connectionMode = "realtime";

      // إعادة الاشتراك بـ realtime
      const userEntry = this.activeChannels.get(this.currentUserId);
      if (userEntry) {
        this.stopPolling(this.currentUserId);

        const messagesChannel = this.createSingleMessagesChannel(
          userEntry.chatIds,
          userEntry.handlers
        );
        this.setupChannelWithReconnect(messagesChannel, this.currentUserId);

        userEntry.messagesChannel = messagesChannel;
        userEntry.isPollingActive = false;
      }
    }
  }

  public getDetailedStatus() {
    const status = {
      isDestroyed: this.isDestroyed,
      isOnline: this.isOnline,
      connectionMode: this.connectionMode,
      connectionFailureCount: this.connectionFailureCount,
      activeChannels: this.activeChannels.size,
      activePollingIntervals: this.pollingIntervals.size,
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
        isPollingActive: userChannels.isPollingActive,
        messagesChannelTopic: userChannels.messagesChannel?.topic,
        lastMessageTimestamp: userChannels.lastMessageTimestamp,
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
    console.log("📵 Network disconnected");
    this.connectionMode = "offline";

    for (const userId of this.activeChannels.keys()) {
      this.closeUserChannels(userId, false);
      this.stopPolling(userId);
      this.cancelReconnectTimeout(userId);
    }
  }

  private handleNetworkReconnect() {
    console.log("📶 Network reconnected");
    this.connectionMode = "realtime";
    this.connectionFailureCount = 0;

    for (const userId of this.activeChannels.keys()) {
      this.scheduleReconnection(userId, 0);
    }
  }

  private createNoOpSubscription() {
    return {
      unsubscribe: () => {},
      updateChatIds: () => {},
      getCurrentMode: () => this.connectionMode,
      forcePollingMode: () => {},
      tryRealtimeMode: async () => {},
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
      isPollingActive: false,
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
      getCurrentMode: () => this.connectionMode,
      forcePollingMode: () => {},
      tryRealtimeMode: async () => {},
    };
  }

  private scheduleReconnection(userId: string, baseAttempts?: number) {
    if (this.isDestroyed || !this.isOnline) return;

    const attempts = baseAttempts ?? this.reconnectAttempts.get(userId) ?? 0;

    if (attempts >= this.maxReconnectAttempts) {
      console.error(
        `❌ Max reconnection attempts reached for user ${userId}, switching to polling`
      );
      this.switchToPollingMode(userId);
      return;
    }

    this.cancelReconnectTimeout(userId);

    const delay = this.reconnectDelay * Math.pow(2, attempts);
    console.log(
      `🔄 Scheduling reconnection for ${userId} in ${delay}ms (attempt ${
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

  private async resubscribeUser(userId: string, attempts: number = 0) {
    if (this.isDestroyed || !this.isOnline) return;

    const userEntry = this.activeChannels.get(userId);
    if (!userEntry) return;

    this.reconnectAttempts.set(userId, attempts);

    this.closeUserChannels(userId, false);
    this.stopPolling(userId);

    const messagesChannel = this.createSingleMessagesChannel(
      userEntry.chatIds,
      userEntry.handlers
    );
    this.setupChannelWithReconnect(messagesChannel, userId);

    const newUserChannels: UserChannels = {
      messagesChannel,
      chatIds: userEntry.chatIds,
      handlers: userEntry.handlers,
      isPollingActive: false,
      lastMessageTimestamp: userEntry.lastMessageTimestamp,
    };

    this.activeChannels.set(userId, newUserChannels);
  }

  private updateUserChatIds(newChatIds: string[]) {
    if (this.isDestroyed) return;

    const userEntry = this.activeChannels.get(this.currentUserId);
    if (!userEntry) return;

    const validChatIds = newChatIds.filter(
      (id) => id && typeof id === "string"
    );

    if (!this.isOnline) {
      userEntry.chatIds = validChatIds;
      return;
    }

    // إذا كان في وضع polling
    if (userEntry.isPollingActive) {
      this.stopPolling(this.currentUserId);
      userEntry.chatIds = validChatIds;
      this.startPolling(this.currentUserId, validChatIds, userEntry.handlers);
      return;
    }

    // إذا كان في وضع realtime
    this.closeUserChannels(this.currentUserId, false);

    const messagesChannel = this.createSingleMessagesChannel(
      validChatIds,
      userEntry.handlers
    );
    this.setupChannelWithReconnect(messagesChannel, this.currentUserId);

    const updatedUserChannels: UserChannels = {
      messagesChannel,
      chatIds: validChatIds,
      handlers: userEntry.handlers,
      isPollingActive: false,
      lastMessageTimestamp: userEntry.lastMessageTimestamp,
    };

    this.activeChannels.set(this.currentUserId, updatedUserChannels);
  }

  // إصلاح: تبسيط دالة تحديد الرسائل كمقروءة
  async markMessagesAsRead(chatId: string, messageIds: string[]) {
    if (this.isDestroyed) {
      return { error: new Error("Service is destroyed") };
    }

    if (messageIds.length === 0) {
      return { error: null };
    }

    try {
      // تبسيط: إزالة batch processing المعقد واستخدام الطريقة المباشرة
      const { error } = await supabase
        .from("messages")
        .update({ is_read: true })
        .in("message_id", messageIds)
        .eq("chat_id", chatId)
        .neq("sender_id", this.currentUserId);

      if (error) {
        console.error("Error marking messages as read:", error);
        return { error };
      }

      return { error: null };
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
      // تحسين: استخدام count فقط بدون جلب البيانات
      const { count, error } = await supabase
        .from("messages")
        .select("message_id", { count: "exact", head: true })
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
    this.stopPolling(userId);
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

    console.log("🔄 Destroying EnhancedChatService");
    this.isDestroyed = true;

    // Cancel all reconnect timeouts
    for (const [userId, timeoutId] of this.reconnectTimeouts) {
      clearTimeout(timeoutId);
    }
    this.reconnectTimeouts.clear();

    // Stop all polling intervals
    for (const [userId, intervalId] of this.pollingIntervals) {
      clearInterval(intervalId);
    }
    this.pollingIntervals.clear();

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

    console.log("✅ EnhancedChatService destroyed successfully");
  }

  public isHealthy(): boolean {
    return !this.isDestroyed && this.isOnline;
  }

  public getStatus() {
    return {
      isDestroyed: this.isDestroyed,
      isOnline: this.isOnline,
      connectionMode: this.connectionMode,
      connectionFailureCount: this.connectionFailureCount,
      activeChannels: this.activeChannels.size,
      activePollingIntervals: this.pollingIntervals.size,
      reconnectTimeouts: this.reconnectTimeouts.size,
      reconnectAttempts: Object.fromEntries(this.reconnectAttempts),
    };
  }

  // دالة مساعدة للتحقق من حالة الاتصال وإرجاع معلومات مفصلة
  public async getConnectionHealth() {
    const canConnectRealtime = await this.testRealtimeConnection();
    const status = this.getStatus();

    return {
      ...status,
      canConnectRealtime,
      recommendedMode: canConnectRealtime ? "realtime" : "polling",
      uptime: Date.now() - this.connectionFailureCount * this.reconnectDelay,
    };
  }

  // دالة لإعادة تشغيل الخدمة بالكامل
  public async restart() {
    console.log("🔄 Restarting EnhancedChatService");

    const currentSubscriptions = new Map();

    // حفظ الاشتراكات الحالية
    for (const [userId, userEntry] of this.activeChannels) {
      currentSubscriptions.set(userId, {
        chatIds: userEntry.chatIds,
        handlers: userEntry.handlers,
      });
    }

    // تدمير الحالة الحالية
    for (const userId of this.activeChannels.keys()) {
      this.unsubscribeUser(userId);
    }

    // إعادة تعيين العدادات
    this.connectionFailureCount = 0;
    this.connectionMode = "realtime";

    // إعادة الاشتراك
    for (const [userId, subscription] of currentSubscriptions) {
      this.subscribeToUserChatsRealtime(
        subscription.chatIds,
        subscription.handlers
      );
    }

    console.log("✅ EnhancedChatService restarted successfully");
  }
}
