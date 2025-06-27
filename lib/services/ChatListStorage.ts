import { ChatBatchUpdate, ChatSummary } from "@/types/ChatList";
import * as FileSystem from "expo-file-system";

const CHAT_CACHE_FILE = FileSystem.documentDirectory + "chat_list_simple.json";

export class OptimizedChatStorage {
  private static inMemoryCache: ChatSummary[] | null = null;
  private static writeQueue: Promise<void> = Promise.resolve();
  private static isSaving = false;

  // Initialize in-memory cache
  private static async initialize() {
    if (this.inMemoryCache) return;

    try {
      const exists = await FileSystem.getInfoAsync(CHAT_CACHE_FILE);
      if (!exists.exists) {
        this.inMemoryCache = [];
        await FileSystem.writeAsStringAsync(CHAT_CACHE_FILE, "[]");
        return;
      }

      const content = await FileSystem.readAsStringAsync(CHAT_CACHE_FILE);
      this.inMemoryCache = JSON.parse(content) as ChatSummary[];
    } catch (error) {
      console.error("📦 Cache init failed:", error);
      this.inMemoryCache = [];
    }
  }

  // Debounced file write
  private static async persist() {
    if (!this.inMemoryCache) return;

    this.writeQueue = this.writeQueue.then(async () => {
      if (this.isSaving) return;

      this.isSaving = true;
      try {
        const data = JSON.stringify(this.inMemoryCache);
        await FileSystem.writeAsStringAsync(CHAT_CACHE_FILE, data, {
          encoding: FileSystem.EncodingType.UTF8,
        });
      } catch (error) {
        console.error("💾 Write failed:", error);
      } finally {
        this.isSaving = false;
      }
    });
  }

  // ✅ Get all chats (O(1) after init)
  static async getAll(): Promise<ChatSummary[]> {
    await this.initialize();
    return this.inMemoryCache!;
  }

  // ➕ Upsert with O(n) find, O(1) update
  static async upsert(chat: ChatSummary): Promise<void> {
    await this.initialize();
    const cache = this.inMemoryCache!;
    const index = cache.findIndex((c) => c.chat_id === chat.chat_id);

    if (index !== -1) {
      cache[index] = {
        ...cache[index],
        ...chat,
        other_full_name: chat.other_full_name ?? cache[index].other_full_name,
        other_profile_image:
          chat.other_profile_image ?? cache[index].other_profile_image,
        other_last_seen: chat.other_last_seen ?? cache[index].other_last_seen,
      };
    } else {
      cache.unshift({
        ...chat,
        unread_count: chat.unread_count ?? 0, // Ensure unread_count is a number
      });
    }
    this.persist();
  }

  // ❌ Delete with O(n) filter
  static async remove(chat_id: string): Promise<void> {
    await this.initialize();
    this.inMemoryCache = this.inMemoryCache!.filter(
      (c) => c.chat_id !== chat_id
    );
    this.persist();
  }

  // 🔄 Batch update with O(n + u + r)

  static async batchUpdate(updates: ChatBatchUpdate): Promise<void> {
    await this.initialize();
    let cache = [...this.inMemoryCache!];
    const removeSet = new Set(updates.remove || []);

    // Fast removal
    cache = cache.filter((chat) => !removeSet.has(chat.chat_id));

    // Optimized upsert
    const updateMap = new Map<string, ChatSummary>();
    updates.upsert?.forEach((chat) =>
      updateMap.set(chat.chat_id, {
        ...chat,
        unread_count: chat.unread_count ?? 0, // Ensure unread_count is a number
      } as ChatSummary)
    );

    cache = cache.map((chat) => {
      const update = updateMap.get(chat.chat_id);
      return update
        ? {
            ...chat,
            ...update,
            unread_count: update.unread_count ?? chat.unread_count,
            other_full_name: update.other_full_name ?? chat.other_full_name,
            other_profile_image:
              update.other_profile_image ?? chat.other_profile_image,
            other_last_seen: update.other_last_seen ?? chat.other_last_seen,
          }
        : chat;
    });

    // Add new chats
    updates.upsert?.forEach((chat) => {
      if (!cache.some((c) => c.chat_id === chat.chat_id)) {
        cache.unshift({
          ...chat,
          unread_count: chat.unread_count ?? 0, // Ensure unread_count is a number
        } as ChatSummary);
      }
    });

    this.inMemoryCache = cache;
    this.persist();
  }

  // 🗺️ Get map (O(n) once)
  static async getMap(): Promise<Map<string, ChatSummary>> {
    const all = await this.getAll();
    return new Map(all.map((chat) => [chat.chat_id, chat]));
  }

  // 🕒 Optimized last seen update
  static async updateLastSeen(
    chat_id: string,
    lastSeen: string
  ): Promise<void> {
    await this.initialize();
    const cache = this.inMemoryCache!;
    const index = cache.findIndex((c) => c.chat_id === chat_id);

    if (index !== -1) {
      cache[index].other_last_seen = lastSeen;
      this.persist();
    }
  }

  // 🗑️ Clear cache
  static async clear(): Promise<void> {
    this.inMemoryCache = [];
    await FileSystem.deleteAsync(CHAT_CACHE_FILE, { idempotent: true });
  }
}
