import { GuestPrompt } from "@/components/Auth/GuestPrompt";
import ReusableSafeAreaView from "@/components/ReusableSafeAreaView";
import NotfoundPage from "@/components/ui/NotfoundPage";
import { translationChats } from "@/constants/langs/ChatsLang";
import { MessageService } from "@/lib/messgaesServers2";
import { useAuthStore } from "@/stores/useAuthStore";
import { ChatSummary, RealtimeMessagePayload } from "@/types/chats";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const Chats = () => {
  const user = useAuthStore((state) => state.user);
  const isGuest = !user || user.isGuest;
  const lang = useAuthStore((state) => state.lang);
  const t = translationChats[lang] || translationChats.ar;
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const prevUserIdRef = useRef<string | null>(null);
  const realtimeSubRef = useRef<any>(null);
  const currentChatIdsRef = useRef<string[]>([]);
  const isScreenFocusedRef = useRef(true);

  if (isGuest) {
    return (
      <GuestPrompt
        messageKey="messageHosts"
        icon="chatbubbles-outline"
        lang={lang}
      />
    );
  }

  // In your Chats component
  const refreshUnreadCounts = useCallback(async () => {
    if (!user) return;

    try {
      setChats((prev) =>
        prev.map((chat) => ({
          ...chat,
          unread_count: 0,
        }))
      );
    } catch (error) {
      console.error("Failed to refresh unread counts:", error);
    }
  }, [user]);

  // Refresh unread counts when component focuses
  useFocusEffect(
    useCallback(() => {
      refreshUnreadCounts();
    }, [refreshUnreadCounts])
  );

  // Also refresh periodically
  useEffect(() => {
    const interval = setInterval(refreshUnreadCounts, 30000); // 30 seconds
    return () => clearInterval(interval);
  }, [refreshUnreadCounts]);

  // Fixed: Add this useEffect to reset unread counts when chats are loaded
  useEffect(() => {
    if (chats.length > 0) {
      // Reset unread counts for chats that are already read
      setChats((prev) =>
        prev.map((chat) => ({
          ...chat,
          unread_count: chat.unread_count > 0 ? chat.unread_count : 0,
        }))
      );
    }
  }, []);

  // Update ref when chats change
  useEffect(() => {
    currentChatIdsRef.current = chats.map((chat) => chat.chat_id);
  }, [chats]);

  // Load chats from cache
  const loadCachedChats = useCallback(async (): Promise<
    ChatSummary[] | null
  > => {
    if (!user) return null;
    try {
      return await MessageService.getCachedChatList(user.id);
    } catch (error) {
      console.error("Cache load error:", error);
      return null;
    }
  }, [user]);

  // Fetch chats from server
  const fetchChats = useCallback(async (): Promise<ChatSummary[]> => {
    if (!user) return [];
    try {
      return await MessageService.getUserChats(user.id);
    } catch (error) {
      console.error("Fetch error:", error);
      const cached = await loadCachedChats();
      return cached || [];
    }
  }, [user, loadCachedChats]);

  const handleChatPress = useCallback(
    (item: ChatSummary) => {
      // Only reset if there are unread messages
      if (item.unread_count > 0) {
        setChats((prev) =>
          prev.map((chat) =>
            chat.chat_id === item.chat_id ? { ...chat, unread_count: 0 } : chat
          )
        );

        // Update cache immediately
        MessageService.updateChatUnreadCount(item.chat_id, 0).catch(
          console.error
        );
      }

      router.push(`/screens/ChatRoom/${item.chat_id}`);
    },
    [router]
  );

  // Background refresh
  const refreshChatsInBackground = useCallback(async () => {
    if (!user) return;
    try {
      const data = await fetchChats();
      setChats(data);
      await MessageService.cacheChatList(user.id, data);
    } catch (error) {
      console.error("Background refresh error:", error);
    }
  }, [user, fetchChats]);

  // Handle real-time updates
  const handleRealtimeUpdate = useCallback(
    (incomingMessage: RealtimeMessagePayload) => {
      setChats((prev) => {
        const chatIndex = prev.findIndex(
          (c) => c.chat_id === incomingMessage.chat_id
        );

        if (chatIndex > -1) {
          const updated = [...prev];
          const chatToUpdate = updated[chatIndex];

          // Only increment unread count if screen not focused
          const unreadIncrement = isScreenFocusedRef.current ? 0 : 1;

          updated[chatIndex] = {
            ...chatToUpdate,
            last_message: incomingMessage.content,
            last_message_time: incomingMessage.sent_at,
            unread_count: chatToUpdate.unread_count + unreadIncrement,
          };

          // Move to top if not first
          if (chatIndex > 0) {
            const [movedChat] = updated.splice(chatIndex, 1);
            return [movedChat, ...updated];
          }
          return updated;
        } else if (
          !currentChatIdsRef.current.includes(incomingMessage.chat_id)
        ) {
          // New chat - refresh in background
          setTimeout(refreshChatsInBackground, 500);
        }
        return prev;
      });
    },
    [refreshChatsInBackground]
  );

  // Initialize chats
  useEffect(() => {
    if (!user || user.id === prevUserIdRef.current) return;
    prevUserIdRef.current = user.id;

    const initChats = async () => {
      setLoading(true);

      // Parallel cache + network fetch
      const [cached, fresh] = await Promise.all([
        loadCachedChats(),
        fetchChats().catch(() => []),
      ]);

      // Use fresh data if available, fallback to cache
      setChats(fresh.length ? fresh : cached || []);
      setLoading(false);
    };

    initChats();

    return () => {
      realtimeSubRef.current?.unsubscribe();
    };
  }, [user, loadCachedChats, fetchChats]);

  // Setup real-time subscriptions
  useEffect(() => {
    if (!user || chats.length === 0) return;

    realtimeSubRef.current?.unsubscribe();

    const chatIds = chats.map((chat) => chat.chat_id);
    realtimeSubRef.current = MessageService.subscribeToUserChatsRealtime(
      chatIds,
      user.id,
      handleRealtimeUpdate
    );

    return () => {
      realtimeSubRef.current?.unsubscribe();
    };
  }, [user, chats, handleRealtimeUpdate]);

  // Track screen focus
  useEffect(() => {
    isScreenFocusedRef.current = true;
    return () => {
      isScreenFocusedRef.current = false;
    };
  }, []);

  if (loading && chats.length === 0) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!chats || chats.length === 0) {
    return <NotfoundPage text={t.noChats} lang={lang} />;
  }

  // Optimized Chat list item
  const ChatListItem = React.memo(({ item }: { item: ChatSummary }) => (
    <TouchableOpacity
      onPress={() => handleChatPress(item)}
      className="flex-row items-center p-4 border-b border-gray-200"
    >
      {item.other_profile_image ? (
        <Image
          source={{ uri: item.other_profile_image }}
          className="w-12 h-12 rounded-full mr-3"
        />
      ) : (
        <View className="w-12 h-12 rounded-full bg-gray-300 justify-center items-center mr-3">
          <Text className="text-lg font-bold">
            {item.other_full_name?.charAt(0)?.toUpperCase() || "?"}
          </Text>
        </View>
      )}
      <View className="flex-1">
        <Text className="font-semibold text-base" numberOfLines={1}>
          {item.other_full_name || "Unknown User"}
        </Text>
        <Text
          className="text-sm mt-1 text-gray-500"
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {item.last_message}
        </Text>
      </View>
      <View className="items-end">
        <Text className="text-xs text-gray-400 mb-1">
          {new Date(item.last_message_time ?? 0).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </Text>
        {item.unread_count > 0 && (
          <View className="bg-red-500 rounded-full w-6 h-6 justify-center items-center">
            <Text className="text-white text-xs">
              {Math.min(item.unread_count, 99)}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  ));

  return (
    <ReusableSafeAreaView
      refreshing={loading}
      onRefresh={refreshChatsInBackground}
    >
      <FlatList
        data={chats}
        scrollEnabled={false}
        keyExtractor={(item) => item.chat_id}
        renderItem={({ item }) => <ChatListItem item={item} />}
        initialNumToRender={10}
        maxToRenderPerBatch={5}
        windowSize={10}
        refreshing={loading}
        ListEmptyComponent={
          <View className="flex-1 justify-center items-center p-4">
            <Text className="text-lg text-gray-500">{t.noChats}</Text>
          </View>
        }
      />
    </ReusableSafeAreaView>
  );
};

export default Chats;
