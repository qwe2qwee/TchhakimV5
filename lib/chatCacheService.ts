// chatCacheService.ts
import { ChatSummary } from "@/types/chats";
import AsyncStorage from "@react-native-async-storage/async-storage";

const CHAT_CACHE_KEY = "USER_CHATS_CACHE";

export const saveChatsCache = async (userId: string, chats: ChatSummary[]) => {
  try {
    const cacheData = {
      data: chats,
      timestamp: Date.now(),
    };
    await AsyncStorage.setItem(
      `${CHAT_CACHE_KEY}_${userId}`,
      JSON.stringify(cacheData)
    );
  } catch (error) {
    console.error("Cache save error:", error);
  }
};

export const loadChatsCache = async (
  userId: string
): Promise<{ data: ChatSummary[]; timestamp: number } | null> => {
  try {
    const cache = await AsyncStorage.getItem(`${CHAT_CACHE_KEY}_${userId}`);
    return cache ? JSON.parse(cache) : null;
  } catch (error) {
    console.error("Cache load error:", error);
    return null;
  }
};
