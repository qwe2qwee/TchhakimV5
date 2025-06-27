// تحسين أداء صفحة الدردشات
import NotfoundPage from "@/components/ui/NotfoundPage";
import { translationChats } from "@/constants/langs/ChatsLang";
import { ChatService } from "@/lib/services/chat-service";
import { useAuthStore } from "@/stores/useAuthStore";
import { useChatListStore } from "@/stores/useChatListStore";
import { ChatSummary } from "@/types/ChatList";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  GestureHandlerRootView,
  RectButton,
} from "react-native-gesture-handler";
import Swipeable from "react-native-gesture-handler/Swipeable";
import { SafeAreaView } from "react-native-safe-area-context";

const formatChatTime = (dateString?: string) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const now = new Date();

  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) {
    return "Yesterday";
  }

  return date.toLocaleDateString([], { month: "short", day: "numeric" });
};

const Chats = () => {
  const user = useAuthStore((state) => state.user);
  const isGuest = !user || user.isGuest;
  const lang = useAuthStore((state) => state.lang);
  const t = translationChats[lang] || translationChats.ar;
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const chats = useChatListStore((state) => state.chats);
  const setChats = useChatListStore((state) => state.setChats);

  const prevUserIdRef = useRef<string | null>(null);
  const realtimeSubRef = useRef<any>(null);
  const currentChatIdsRef = useRef<string[]>([]);
  const isScreenFocusedRef = useRef(true);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 20;
  const [hasMore, setHasMore] = useState(true);
  const swipeableRefs = useRef<Map<string, Swipeable | null>>(new Map());

  // Close all swipeable items except current
  const closeOtherSwipeables = (currentChatId: string) => {
    swipeableRefs.current.forEach((ref, chatId) => {
      if (ref && chatId !== currentChatId) {
        ref.close();
      }
    });
  };

  // تحميل المحادثات المخبأة أولاً
  const loadCachedChatsFirst = useCallback(async () => {
    if (!user) return;

    try {
      const { chats: cachedChats } = await ChatService.getChats(
        user.id,
        1,
        PAGE_SIZE,
        false
      );

      if (cachedChats.length > 0) {
        setChats(cachedChats);
      }

      setInitialLoading(false);
    } catch (error) {
      console.error("❌ Failed to load cached chats:", error);
      setInitialLoading(false);
    }
  }, [user]);

  // جلب أحدث البيانات من الخادم
  const fetchServerChats = useCallback(
    async (forceRefresh = true) => {
      if (!user) return;

      try {
        setRefreshing(true);
        const { chats: serverChats, hasMore: more } =
          await ChatService.getChats(user.id, 1, PAGE_SIZE, forceRefresh);

        setChats(serverChats);
        setHasMore(more);
        setPage(1);

        const unreadMap = await ChatService.fetchUnreadCounts(user.id);
        setChats((prevChats) =>
          prevChats.map((chat) => ({
            ...chat,
            unread_count: unreadMap[chat.chat_id] || 0,
          }))
        );
      } catch (error) {
        console.error("Failed to fetch server chats:", error);
      } finally {
        setRefreshing(false);
      }
    },
    [user]
  );

  // التهيئة الأولية للمحادثات
  const initChats = useCallback(async () => {
    if (!user) return;

    await loadCachedChatsFirst();

    // جلب البيانات الحديثة من الخادم في الخلفية
    setTimeout(() => {
      fetchServerChats();
    }, 100);
  }, [user, loadCachedChatsFirst, fetchServerChats]);

  // تحديث عدد الرسائل غير المقروءة
  const refreshUnreadCounts = useCallback(async () => {
    if (!user || chats.length === 0) return;

    try {
      const unreadMap = await ChatService.fetchUnreadCounts(user.id);
      setChats((prevChats) =>
        prevChats.map((chat) => ({
          ...chat,
          unread_count: unreadMap[chat.chat_id] || 0,
        }))
      );
    } catch (error) {
      console.error("Failed to refresh unread counts:", error);
    }
  }, [user, chats.length]);

  useFocusEffect(
    useCallback(() => {
      isScreenFocusedRef.current = true;
      setTimeout(() => {
        refreshUnreadCounts();
      }, 500);

      return () => {
        isScreenFocusedRef.current = false;
        // Close all swipeables when screen loses focus
        swipeableRefs.current.forEach((ref) => ref?.close());
      };
    }, [refreshUnreadCounts])
  );

  useEffect(() => {
    return () => {
      realtimeSubRef.current?.unsubscribe();
      realtimeSubRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!user || user.id === prevUserIdRef.current) return;
    prevUserIdRef.current = user.id;
    initChats();
  }, [user, initChats]);

  const handleChatPress = useCallback(
    (item: ChatSummary) => {
      realtimeSubRef.current?.unsubscribe();
      realtimeSubRef.current = null;

      if (item.unread_count > 0) {
        setChats((prev) =>
          prev.map((chat) =>
            chat.chat_id === item.chat_id ? { ...chat, unread_count: 0 } : chat
          )
        );
      }
      router.push(`/screens/ChatRoom/${item.chat_id}`);
    },
    [router]
  );

  // تحديث المحادثات في الخلفية
  const refreshChatsInBackground = useCallback(async () => {
    if (!user) return;
    await fetchServerChats(true);
  }, [user, fetchServerChats]);

  const handleRealtimeUpdate = useCallback(
    (incomingMessage: {
      chat_id: string;
      content: string;
      sent_at: string;
      sender_id: string;
    }) => {
      setChats((prev) => {
        const chatIndex = prev.findIndex(
          (c) => c.chat_id === incomingMessage.chat_id
        );

        if (chatIndex > -1) {
          const updated = [...prev];
          const chatToUpdate = updated[chatIndex];
          const unreadIncrement = isScreenFocusedRef.current ? 0 : 1;

          updated[chatIndex] = {
            ...chatToUpdate,
            last_message: incomingMessage.content,
            last_message_time: incomingMessage.sent_at,
            unread_count: chatToUpdate.unread_count + unreadIncrement,
          };

          if (chatIndex > 0) {
            const [movedChat] = updated.splice(chatIndex, 1);
            return [movedChat, ...updated];
          }
          return updated;
        } else {
          setTimeout(() => refreshChatsInBackground(), 1000);
        }
        return prev;
      });
    },
    [refreshChatsInBackground]
  );

  useEffect(() => {
    if (!user || chats.length === 0) return;

    const chatIds = chats.map((chat) => chat.chat_id);

    if (
      chatIds.length === currentChatIdsRef.current.length &&
      chatIds.every((id) => currentChatIdsRef.current.includes(id))
    ) {
      return;
    }

    realtimeSubRef.current?.unsubscribe();
    currentChatIdsRef.current = chatIds;

    realtimeSubRef.current = ChatService.subscribeToUserChatsRealtime(
      chatIds,
      user.id,
      handleRealtimeUpdate
    );

    return () => {
      realtimeSubRef.current?.unsubscribe();
    };
  }, [user, chats, handleRealtimeUpdate]);

  // تحميل المزيد من المحادثات مع دعم التقسيم الصفحي
  const loadMoreChats = useCallback(async () => {
    if (!user || loading || !hasMore) return;

    setLoading(true);
    try {
      const nextPage = page + 1;
      const { chats: newChats, hasMore: more } = await ChatService.getChats(
        user.id,
        nextPage,
        PAGE_SIZE,
        false
      );

      if (newChats.length > 0) {
        setPage(nextPage);
        setHasMore(more);
        setChats((prev) => [...prev, ...newChats]);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error("Failed to load more chats:", error);
    } finally {
      setLoading(false);
    }
  }, [user, page, hasMore, loading]);

  // حذف محادثة
  const handleDeleteChat = useCallback(
    async (chatId: string) => {
      try {
        // Optimistic UI update
        setChats((prev) => prev.filter((chat) => chat.chat_id !== chatId));

        await ChatService.deleteChatForUser(chatId, user?.id || "");

        // Close swipeable after deletion
        swipeableRefs.current.get(chatId)?.close();
        swipeableRefs.current.delete(chatId);
      } catch (error) {
        console.error("Failed to delete chat:", error);
        Alert.alert("Error", "Failed to delete chat");
        // Revert on error
        refreshChatsInBackground();
      }
    },
    [user]
  );

  // Render swipeable delete button
  const renderRightActions = (chatId: string) => (
    <RectButton
      style={styles.deleteButton}
      onPress={() => handleDeleteChat(chatId)}
    >
      <Text style={styles.deleteButtonText}>{t.delete || "Delete"}</Text>
    </RectButton>
  );

  const ChatListItem = React.memo(({ item }: { item: ChatSummary }) => (
    <Swipeable
      ref={(ref) => {
        if (ref) {
          swipeableRefs.current.set(item.chat_id, ref);
        } else {
          swipeableRefs.current.delete(item.chat_id);
        }
      }}
      friction={2}
      rightThreshold={40}
      renderRightActions={() => renderRightActions(item.chat_id)}
      onSwipeableWillOpen={() => closeOtherSwipeables(item.chat_id)}
    >
      <TouchableOpacity
        onPress={() => handleChatPress(item)}
        className="flex-row items-center p-4 border-b border-gray-100"
        activeOpacity={0.7}
      >
        {item.other_profile_image ? (
          <View className="w-12 h-12 rounded-full overflow-hidden mr-3">
            <Image
              source={{ uri: item.other_profile_image }}
              style={{ width: "100%", height: "100%" }}
              resizeMode="cover"
              defaultSource={require("@/assets/icons/lprofile.png")}
            />
          </View>
        ) : (
          <View className="w-12 h-12 rounded-full bg-gray-300 justify-center items-center mr-3">
            <Text className="text-lg font-bold text-gray-600">
              {item.other_full_name?.charAt(0)?.toUpperCase() || "?"}
            </Text>
          </View>
        )}
        <View className="flex-1">
          <Text
            className="font-semibold text-base text-gray-900"
            numberOfLines={1}
          >
            {item.other_full_name || "Unknown User"}
          </Text>
          <Text
            className="text-sm mt-1 text-gray-500"
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {item.last_message || "No messages yet"}
          </Text>
        </View>
        <View className="items-end">
          <Text className="text-xs text-gray-400 mb-1">
            {formatChatTime(item.last_message_time)}
          </Text>
          {item.unread_count > 0 && (
            <View className="bg-red-500 rounded-full w-6 h-6 justify-center items-center">
              <Text className="text-white text-xs font-medium">
                {Math.min(item.unread_count, 99)}
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Swipeable>
  ));

  // تحسين شاشة التحميل الأولي
  if (initialLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#FAFAFA" }}>
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            padding: 20,
          }}
        >
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text
            style={{
              marginTop: 12,
              fontSize: 16,
              color: "#6b7280",
              textAlign: "center",
            }}
          >
            {lang === "ar" ? "جاري تحميل المحادثات..." : "Loading chats..."}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!chats || chats.length === 0) {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <NotfoundPage text={t.noChats} lang={lang} />
      </SafeAreaView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1, backgroundColor: "#ffffff" }}>
        <FlatList
          data={chats}
          keyExtractor={(item) => item.chat_id}
          renderItem={({ item }) => <ChatListItem item={item} />}
          initialNumToRender={10}
          maxToRenderPerBatch={5}
          windowSize={10}
          removeClippedSubviews={true}
          getItemLayout={(_, index) => ({
            length: 76,
            offset: 76 * index,
            index,
          })}
          refreshing={refreshing}
          onRefresh={refreshChatsInBackground}
          onEndReached={loadMoreChats}
          onEndReachedThreshold={0.2}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={
            loading ? (
              <ActivityIndicator size="small" color="#3b82f6" />
            ) : !hasMore && chats.length > 0 ? (
              <Text className="text-center py-4 text-gray-500">
                {lang === "ar" ? "تم عرض جميع المحادثات" : "All chats loaded"}
              </Text>
            ) : null
          }
        />
      </SafeAreaView>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  deleteButton: {
    backgroundColor: "red",
    justifyContent: "center",
    alignItems: "center",
    width: 80,
    height: "100%",
  },
  deleteButtonText: {
    color: "white",
    fontWeight: "bold",
  },
});

export default Chats;
