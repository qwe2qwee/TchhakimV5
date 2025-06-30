// تحسين أداء صفحة الدردشات - نسخة محسنة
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
  InteractionManager,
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

// مكون منفصل لعنصر المحادثة لتحسين الأداء
const ChatListItem = React.memo(
  ({
    item,
    onPress,
    onDelete,
    deleteText,
    onSwipeableRef,
    onSwipeableWillOpen,
  }: {
    item: ChatSummary;
    onPress: (item: ChatSummary) => void;
    onDelete: (chatId: string) => void;
    deleteText: string;
    onSwipeableRef: (chatId: string, ref: Swipeable | null) => void;
    onSwipeableWillOpen: (chatId: string) => void;
  }) => {
    const renderRightActions = useCallback(
      () => (
        <RectButton
          style={styles.deleteButton}
          onPress={() => onDelete(item.chat_id)}
        >
          <Text style={styles.deleteButtonText}>{deleteText}</Text>
        </RectButton>
      ),
      [item.chat_id, onDelete, deleteText]
    );

    const handleSwipeableRef = useCallback(
      (ref: Swipeable | null) => {
        onSwipeableRef(item.chat_id, ref);
      },
      [item.chat_id, onSwipeableRef]
    );

    const handleSwipeableWillOpen = useCallback(() => {
      onSwipeableWillOpen(item.chat_id);
    }, [item.chat_id, onSwipeableWillOpen]);

    const handlePress = useCallback(() => {
      onPress(item);
    }, [item, onPress]);

    return (
      <Swipeable
        ref={handleSwipeableRef}
        friction={2}
        rightThreshold={40}
        renderRightActions={renderRightActions}
        onSwipeableWillOpen={handleSwipeableWillOpen}
      >
        <TouchableOpacity
          onPress={handlePress}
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
    );
  }
);

ChatListItem.displayName = "ChatListItem";

// مكون Skeleton للتحميل الأولي
const ChatSkeleton = React.memo(() => (
  <View className="flex-row items-center p-4 border-b border-gray-100">
    <View className="w-12 h-12 rounded-full bg-gray-200 mr-3 animate-pulse" />
    <View className="flex-1">
      <View className="h-4 bg-gray-200 rounded w-3/4 mb-2 animate-pulse" />
      <View className="h-3 bg-gray-200 rounded w-1/2 animate-pulse" />
    </View>
    <View className="items-end">
      <View className="h-3 bg-gray-200 rounded w-12 mb-1 animate-pulse" />
    </View>
  </View>
));

ChatSkeleton.displayName = "ChatSkeleton";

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
  const isScreenFocusedRef = useRef(true);
  const lastRefreshRef = useRef(0);
  const onEndReachedCalledDuringMomentum = useRef(false);

  const [page, setPage] = useState(1);
  const PAGE_SIZE = 20;
  const [hasMore, setHasMore] = useState(true);
  const swipeableRefs = useRef<Map<string, Swipeable | null>>(new Map());

  // تحسين keyExtractor
  const keyExtractor = useCallback((item: ChatSummary) => item.chat_id, []);

  // تحسين getItemLayout
  const getItemLayout = useCallback(
    (data: any, index: number) => ({
      length: 76,
      offset: 76 * index,
      index,
    }),
    []
  );

  // Close all swipeable items except current
  const closeOtherSwipeables = useCallback((currentChatId: string) => {
    swipeableRefs.current.forEach((ref, chatId) => {
      if (ref && chatId !== currentChatId) {
        ref.close();
      }
    });
  }, []);

  // تحسين إدارة Swipeable refs
  const handleSwipeableRef = useCallback(
    (chatId: string, ref: Swipeable | null) => {
      if (ref) {
        swipeableRefs.current.set(chatId, ref);
      } else {
        swipeableRefs.current.delete(chatId);
      }
    },
    []
  );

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
  }, [user, setChats]);

  // جلب أحدث البيانات من الخادم مع تحسين التوقيت
  const fetchServerChats = useCallback(
    async (forceRefresh = true) => {
      if (!user) return;

      // تجنب الطلبات المتكررة
      const now = Date.now();
      if (!forceRefresh && now - lastRefreshRef.current < 30000) {
        return; // أقل من 30 ثانية من آخر طلب
      }
      lastRefreshRef.current = now;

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
    [user, setChats]
  );

  // التهيئة الأولية للمحادثات
  const initChats = useCallback(async () => {
    if (!user) return;

    await loadCachedChatsFirst();

    // جلب البيانات الحديثة من الخادم في الخلفية
    InteractionManager.runAfterInteractions(() => {
      fetchServerChats();
    });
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
  }, [user, chats.length, setChats]);

  // تحديث المحادثات في الخلفية مع تحسين التوقيت
  const refreshChatsInBackground = useCallback(async () => {
    if (!user) return;
    await fetchServerChats(false); // استخدام التحقق من التوقيت
  }, [user, fetchServerChats]);

  // تحسين useFocusEffect
  useFocusEffect(
    useCallback(() => {
      isScreenFocusedRef.current = true;

      // تحديث أولي عند فتح الشاشة
      refreshChatsInBackground();

      // تحديث كل دقيقة مع تحسين
      const interval = setInterval(() => {
        if (isScreenFocusedRef.current) {
          refreshChatsInBackground();
        }
      }, 60000);

      return () => {
        isScreenFocusedRef.current = false;
        clearInterval(interval);
        swipeableRefs.current.forEach((ref) => ref?.close());
      };
    }, [refreshChatsInBackground])
  );

  useEffect(() => {
    if (!user || user.id === prevUserIdRef.current) return;
    prevUserIdRef.current = user.id;
    initChats();
  }, [user, initChats]);

  const handleChatPress = useCallback(
    (item: ChatSummary) => {
      if (item.unread_count > 0) {
        setChats((prev) =>
          prev.map((chat) =>
            chat.chat_id === item.chat_id ? { ...chat, unread_count: 0 } : chat
          )
        );
      }
      router.push(`/screens/ChatRoom/${item.chat_id}`);
    },
    [router, setChats]
  );

  // تحسين تحميل المزيد من المحادثات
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
  }, [user, page, hasMore, loading, setChats]);

  // تحسين handleEndReached لتجنب التكرار
  const handleEndReached = useCallback(() => {
    if (!onEndReachedCalledDuringMomentum.current) {
      loadMoreChats();
      onEndReachedCalledDuringMomentum.current = true;
    }
  }, [loadMoreChats]);

  const handleMomentumScrollBegin = useCallback(() => {
    onEndReachedCalledDuringMomentum.current = false;
  }, []);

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
    [user, setChats, refreshChatsInBackground]
  );

  // تحسين renderItem
  const renderItem = useCallback(
    ({ item }: { item: ChatSummary }) => (
      <ChatListItem
        item={item}
        onPress={handleChatPress}
        onDelete={handleDeleteChat}
        deleteText={t.delete || "Delete"}
        onSwipeableRef={handleSwipeableRef}
        onSwipeableWillOpen={closeOtherSwipeables}
      />
    ),
    [
      handleChatPress,
      handleDeleteChat,
      t.delete,
      handleSwipeableRef,
      closeOtherSwipeables,
    ]
  );

  // تحسين شاشة التحميل الأولي مع Skeleton
  if (initialLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#ffffff" }}>
        <FlatList
          data={Array(8).fill(null)}
          keyExtractor={(_, index) => `skeleton-${index}`}
          renderItem={() => <ChatSkeleton />}
          showsVerticalScrollIndicator={false}
        />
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
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          getItemLayout={getItemLayout}
          initialNumToRender={10}
          maxToRenderPerBatch={5}
          windowSize={10}
          removeClippedSubviews={true}
          refreshing={refreshing}
          onRefresh={refreshChatsInBackground}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.2}
          onMomentumScrollBegin={handleMomentumScrollBegin}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={
            loading ? (
              <View style={{ padding: 16 }}>
                <ActivityIndicator size="small" color="#3b82f6" />
              </View>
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
