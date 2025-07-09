import { LocalMessage } from "@/types/chat-types";
import * as Clipboard from "expo-clipboard";
import * as FileSystem from "expo-file-system";
import uuid from "react-native-uuid";

const MESSAGE_DIR = FileSystem.documentDirectory + "messages/";

export class OptimizedChatsStorage {
  private static messageCache: Record<string, LocalMessage[]> = {};
  private static writeQueue: Map<string, Promise<void>> = new Map();

  static async ensureMessageDir() {
    const dir = await FileSystem.getInfoAsync(MESSAGE_DIR);
    if (!dir.exists) {
      await FileSystem.makeDirectoryAsync(MESSAGE_DIR, { intermediates: true });
    }
  }

  static getMessageFilePath(chatId: string) {
    return `${MESSAGE_DIR}${chatId}.json`;
  }

  static async getAllChatIds(): Promise<string[]> {
    try {
      await this.ensureMessageDir();
      const files = await FileSystem.readDirectoryAsync(MESSAGE_DIR);
      return files
        .filter((file) => file.endsWith(".json"))
        .map((file) => file.replace(".json", ""));
    } catch (error) {
      console.error("Failed to list chat files:", error);
      return [];
    }
  }

  static async loadMessages(
    chatId: string,
    forceReload = false
  ): Promise<LocalMessage[]> {
    if (!forceReload && this.messageCache[chatId]) {
      return this.messageCache[chatId];
    }

    const path = this.getMessageFilePath(chatId);
    const info = await FileSystem.getInfoAsync(path);

    if (!info.exists) {
      this.messageCache[chatId] = [];
      return [];
    }

    try {
      const content = await FileSystem.readAsStringAsync(path);
      const messages = JSON.parse(content) as LocalMessage[];
      this.messageCache[chatId] = messages;
      return messages;
    } catch (error) {
      console.error("Error loading messages:", error);
      return [];
    }
  }

  static async saveMessagesWithLock(chatId: string, messages: LocalMessage[]) {
    let queue = this.writeQueue.get(chatId) ?? Promise.resolve();

    const newQueue = queue
      .then(async () => {
        try {
          await this.ensureMessageDir();
          const path = this.getMessageFilePath(chatId);
          await FileSystem.writeAsStringAsync(path, JSON.stringify(messages));
          this.messageCache[chatId] = messages;
        } catch (error) {
          console.error("Write operation failed:", error);
        }
      })
      .finally(() => {
        // cleanup or optional: remove from queue
      });

    this.writeQueue.set(chatId, newQueue);
    return newQueue;
  }

  static async addMessage(chatId: string, message: LocalMessage) {
    if (!message.client_id) {
      message.client_id = `local_${uuid.v4()}`;
    }

    const messages = await this.loadMessages(chatId);
    messages.push(message);

    // Sort by created_at to preserve order
    messages.sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );

    await this.saveMessagesWithLock(chatId, messages);
  }

  static async editMessage(
    chatId: string,
    messageId: string,
    updates: Partial<LocalMessage>
  ) {
    const messages = await this.loadMessages(chatId);
    const index = messages.findIndex((m) => m.message_id === messageId);

    if (index !== -1) {
      messages[index] = {
        ...messages[index],
        ...updates,
        is_edited: true,
        updated_at: new Date().toISOString(),
      };
      await this.saveMessagesWithLock(chatId, messages);
    }
  }

  static async deleteMessage(chatId: string, messageId: string) {
    const messages = await this.loadMessages(chatId);
    const filtered = messages.filter((m) => m.message_id !== messageId);
    await this.saveMessagesWithLock(chatId, filtered);
  }

  static async softDeleteMessage(chatId: string, messageId: string) {
    const messages = await this.loadMessages(chatId);
    const index = messages.findIndex((m) => m.message_id === messageId);

    if (index !== -1) {
      messages[index] = {
        ...messages[index],
        is_deleted: true,
        deleted_at: new Date().toISOString(),
      };
      await this.saveMessagesWithLock(chatId, messages);
    }
  }

  static async deleteAllMessages(chatId: string) {
    const path = this.getMessageFilePath(chatId);
    const info = await FileSystem.getInfoAsync(path);

    if (info.exists) {
      await FileSystem.deleteAsync(path);
      delete this.messageCache[chatId];
    }
  }

  static async copyMessageText(msg: LocalMessage) {
    await Clipboard.setStringAsync(msg.content);
  }

  static async markMessagesAsSeen(
    chatId: string,
    userId: string
  ): Promise<LocalMessage[]> {
    const messages = await this.loadMessages(chatId);
    let needsUpdate = false;

    const updated = messages.map((msg) => {
      if (msg.sender_id !== userId && !msg.is_read) {
        needsUpdate = true;
        return { ...msg, is_read: true };
      }
      return msg;
    });

    if (needsUpdate) {
      await this.saveMessagesWithLock(chatId, updated);
    }

    return updated;
  }

  static async getLastMessage(chatId: string): Promise<LocalMessage | null> {
    const messages = await this.loadMessages(chatId);
    if (!messages.length) return null;

    // الرسائل مرتبة حسب التاريخ، لكن نضمن ذلك
    const sorted = messages.sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );

    return sorted[sorted.length - 1] ?? null;
  }

  static async batchAddMessages(chatId: string, newMessages: LocalMessage[]) {
    const messages = await this.loadMessages(chatId);
    const updatedMessages = [...messages, ...newMessages].sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );

    await this.saveMessagesWithLock(chatId, updatedMessages);
  }

  static async getPaginatedMessages(
    chatId: string,
    page: number = 1,
    pageSize: number = 50
  ): Promise<LocalMessage[]> {
    const messages = await this.loadMessages(chatId);
    const start = Math.max(0, messages.length - page * pageSize);
    const end = messages.length - (page - 1) * pageSize;
    return messages.slice(start, end).reverse();
  }
}
