import { ChatBatchUpdate, ChatSummary } from "@/types/ChatList";
import * as FileSystem from "expo-file-system";

const CHAT_CACHE_FILE = FileSystem.documentDirectory + "chat_list_simple.json";

export class OptimizedChatStorage {
  private static inMemoryMap: Map<string, ChatSummary> | null = null;
  private static isLocked = false;

  // 📦 التهيئة
  private static async initialize() {
    if (this.inMemoryMap) return;

    try {
      const exists = await FileSystem.getInfoAsync(CHAT_CACHE_FILE);
      if (!exists.exists) {
        this.inMemoryMap = new Map();
        await FileSystem.writeAsStringAsync(CHAT_CACHE_FILE, "[]");
        return;
      }

      const content = await FileSystem.readAsStringAsync(CHAT_CACHE_FILE);
      const parsed: ChatSummary[] = JSON.parse(content);
      this.inMemoryMap = new Map(parsed.map((chat) => [chat.chat_id, chat]));
    } catch (error) {
      console.error("📦 Cache init failed:", error);
      this.inMemoryMap = new Map();
    }
  }

  // 💾 الحفظ إلى التخزين
  private static async persist() {
    if (!this.inMemoryMap || this.isLocked) return;

    this.isLocked = true;
    try {
      const data = JSON.stringify([...this.inMemoryMap.values()]);
      await FileSystem.writeAsStringAsync(CHAT_CACHE_FILE, data, {
        encoding: FileSystem.EncodingType.UTF8,
      });
    } catch (error) {
      console.error("💾 Write failed:", error);
    } finally {
      this.isLocked = false;
    }
  }

  // 📥 جلب الكل
  static async getAll(): Promise<ChatSummary[]> {
    await this.initialize();
    return [...this.inMemoryMap!.values()];
  }

  static async getById(chatId: string): Promise<ChatSummary | undefined> {
    const all = await this.getAll();
    return all.find((chat) => chat.chat_id === chatId);
  }

  static async getOne(chat_id: string): Promise<ChatSummary | null> {
    await this.initialize();
    const chat = this.inMemoryMap!.get(chat_id);
    return chat ?? null;
  }

  // دالة لتحديث محادثة واحدة وترجع المحادثة المحدثة
  static async upsertAndGet(chat: ChatSummary): Promise<ChatSummary | null> {
    await this.initialize();
    const current = this.inMemoryMap!.get(chat.chat_id);

    const updatedChat: ChatSummary = {
      ...current,
      ...chat,
      other_full_name: chat.other_full_name ?? current?.other_full_name,
      other_profile_image:
        chat.other_profile_image ?? current?.other_profile_image,
      other_last_seen: chat.other_last_seen ?? current?.other_last_seen,
      unread_count: chat.unread_count ?? current?.unread_count ?? 0,
    };

    this.inMemoryMap!.set(chat.chat_id, updatedChat);

    await this.persist();
    await this.getOne(chat.chat_id);

    return updatedChat;
  }

  // 🔄 إدخال أو تحديث محادثة واحدة
  static async upsert(chat: ChatSummary): Promise<void> {
    await this.initialize();
    const current = this.inMemoryMap!.get(chat.chat_id);

    this.inMemoryMap!.set(chat.chat_id, {
      ...current,
      ...chat,
      other_full_name: chat.other_full_name ?? current?.other_full_name,
      other_profile_image:
        chat.other_profile_image ?? current?.other_profile_image,
      other_last_seen: chat.other_last_seen ?? current?.other_last_seen,
      unread_count: chat.unread_count ?? current?.unread_count ?? 0,
    });

    this.persist();
  }

  // ❌ حذف محادثة
  static async remove(chat_id: string): Promise<void> {
    await this.initialize();
    this.inMemoryMap!.delete(chat_id);
    this.persist();
  }

  // 🔁 تحديث جماعي
  static async batchUpdate(updates: ChatBatchUpdate): Promise<void> {
    await this.initialize();
    const map = this.inMemoryMap!;

    // حذف
    updates.remove?.forEach((id) => {
      map.delete(id);
    });

    // تحديث أو إدخال
    updates.upsert?.forEach((chat) => {
      const existing = map.get(chat.chat_id);
      map.set(chat.chat_id, {
        ...existing,
        ...chat,
        other_full_name: chat.other_full_name ?? existing?.other_full_name,
        other_profile_image:
          chat.other_profile_image ?? existing?.other_profile_image,
        other_last_seen: chat.other_last_seen ?? existing?.other_last_seen,
        unread_count: chat.unread_count ?? existing?.unread_count ?? 0,
      });
    });

    this.persist();
  }

  // 🗺️ إرجاع كـ Map
  static async getMap(): Promise<Map<string, ChatSummary>> {
    await this.initialize();
    return new Map(this.inMemoryMap!);
  }

  // 🕒 تحديث lastSeen
  static async updateLastSeen(
    chat_id: string,
    lastSeen: string
  ): Promise<void> {
    await this.initialize();
    const chat = this.inMemoryMap!.get(chat_id);
    if (chat) {
      chat.other_last_seen = lastSeen;
      this.inMemoryMap!.set(chat_id, chat);
      this.persist();
    }
  }

  // 🧹 مسح الكاش
  static async clear(): Promise<void> {
    this.inMemoryMap = new Map();
    await FileSystem.deleteAsync(CHAT_CACHE_FILE, { idempotent: true });
  }
}
