import { MessageType } from "@/constants";
import { LocalMessage } from "@/types/chat-types";
import { updateLastMessageInStore } from "@/utils/updateLastMessageInStore";
import NetInfo from "@react-native-community/netinfo";
import uuid from "react-native-uuid";
import { supabase } from "../supabase";
import { OptimizedChatsStorage } from "./chat-storage";

// Add concurrent operation locks to prevent race conditions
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

async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  retries = 3,
  delay = 500
): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (retries === 0) throw error;
    await new Promise((res) => setTimeout(res, delay));
    return retryWithBackoff(fn, retries - 1, delay * 2);
  }
}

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
    if (existingClientIds.has(message.client_id!)) {
      await OptimizedChatsStorage.editMessage(chatId, message.message_id, {
        status: "sent",
      });
      return;
    }

    try {
      await retryWithBackoff(async () => {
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
            await OptimizedChatsStorage.editMessage(
              chatId,
              message.message_id,
              {
                status: "sent",
              }
            );
            return;
          }
          throw error;
        }

        await OptimizedChatsStorage.editMessage(chatId, message.message_id, {
          ...data,
          status: "sent",
        });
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
    const newId = uuid.v4() as string;

    const localId = client_id || `local-${newId}`;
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
    audio_duration?: number
  ): Promise<LocalMessage> {
    const sent_at = new Date().toISOString();

    // ✅ استدعاء الدالة لإعادة المحادثة قبل إرسال الرسالة
    await supabase.rpc("restore_deleted_chat", {
      chat_uuid: chat_id,
      sender_uuid: sender_id,
    });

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
      created_at: sent_at,
      is_edited: false,
      status: "pending",
      timestamp: sent_at,
      audio_duration: audio_duration,
    };

    await OptimizedChatsStorage.addMessage(chat_id, pendingMessage);

    updateLastMessageInStore(
      chat_id,
      pendingMessage.content,
      pendingMessage.sent_at
    );

    try {
      await retryWithBackoff(async () => {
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
            return this.handleDuplicateMessage(
              chat_id,
              localId,
              pendingMessage
            );
          }
          throw error;
        }

        const sentMessage: LocalMessage = {
          ...pendingMessage,
          ...data,
          status: "sent",
        };
        await OptimizedChatsStorage.editMessage(chat_id, localId, sentMessage);
        // ✅ تحديث ملخص المحادثة بالقيم النهائية
        updateLastMessageInStore(
          chat_id,
          pendingMessage.content,
          pendingMessage.sent_at
        );

        return sentMessage;
      });
    } catch (err) {
      await OptimizedChatsStorage.editMessage(chat_id, localId, {
        status: "failed",
      });
      updateLastMessageInStore(
        chat_id,
        pendingMessage.content,
        pendingMessage.sent_at
      );

      return { ...pendingMessage, status: "failed" };
    }

    return pendingMessage; // fallback return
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

    if (serverMessages.length === 0) {
      return localMessages;
    }

    // نحفظ الرسائل من السيرفر في Set للتأكد من عدم التكرار
    const serverMessageIds = new Set(serverMessages.map((m) => m.message_id));
    const serverClientIds = new Set(
      serverMessages.map((m) => m.client_id).filter(Boolean)
    );

    // نحتفظ برسائل محلية التي مازالت pending أو failed والتي ليست مكررة
    const pendingLocalMessages = localMessages.filter(
      (msg) =>
        (msg.status === "pending" || msg.status === "failed") &&
        !serverMessageIds.has(msg.message_id) &&
        (!msg.client_id || !serverClientIds.has(msg.client_id))
    );

    // دمج القائمتين (الرسائل من السيرفر + الرسائل المحلية المعلقة)
    const mergedMessages = [...serverMessages, ...pendingLocalMessages];

    // حفظ المدمج في الكاش
    await OptimizedChatsStorage.saveMessagesWithLock(chat_id, mergedMessages);

    // إرجاع القائمة المدمجة مرتبة زمنياً (إذا تحتاج)
    mergedMessages.sort(
      (a, b) => new Date(a.sent_at).getTime() - new Date(b.sent_at).getTime()
    );

    return mergedMessages;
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

  ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
}
