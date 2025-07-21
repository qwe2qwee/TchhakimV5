// hooks/useChatList.ts - محسن أكثر
import { ChatService } from "@/lib/services/chat-list-service";
import { EnhancedChatService } from "@/lib/services/EnhancedChatService";
import { useChatListStore } from "@/stores/useChatListStore";
import { ChatSummary, SwipeableRef, UseChatListReturn } from "@/types/ChatList";
import { MAX_RETRIES, MIN_REFRESH_INTERVAL, PAGE_SIZE } from "@/utils/helper";
import { useSafeNavigate } from "@/utils/useSafeNavigate";
import NetInfo from "@react-native-community/netinfo";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { InteractionManager, Keyboard } from "react-native";

export interface User {
  id: string;
  // أضف أي خصائص إضافية حسب الحاجة
}

export const useChatList = (user: User | null): UseChatListReturn => {
  // States
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isConnected, setIsConnected] = useState(true);
  const [retryCount, setRetryCount] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Store
  const chats = useChatListStore((state) => state.chats);
  const setChats = useChatListStore((state) => state.setChats);

  // Refs
  const prevUserIdRef = useRef<string | null>(null);
  const isScreenFocusedRef = useRef(true);
  const lastRefreshRef = useRef(0);
  const onEndReachedCalledDuringMomentum = useRef(false);
  const swipeableRefs = useRef(new Map<string, SwipeableRef>());
  const fetchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { push } = useSafeNavigate();

  const subscriptionRef = useRef<{ unsubscribe: () => void } | null>(null);

  const chatServiceRef = useRef<EnhancedChatService | null>(null);
  const realtimeSubscriptionRef = useRef<{ unsubscribe: () => void } | null>(
    null
  );

  const setupRealtimeForChats = useCallback(() => {
    if (!user || chats.length === 0) return;

    const chatIds = chats.map((c) => c.chat_id);

    // إلغاء الاشتراك السابق
    if (realtimeSubscriptionRef.current) {
      realtimeSubscriptionRef.current.unsubscribe();
    }

    if (!chatServiceRef.current) {
      chatServiceRef.current = new EnhancedChatService(
        process.env.EXPO_PUBLIC_SUPABASE_URL!,
        process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
        user.id
      );
    }

    const handlers = {
      onNewMessage: (msg: any) => {
        if (!msg.chat_id || !msg.content) return;
        setChats((prevChats) => {
          const updatedChats = prevChats.map((chat) =>
            chat.chat_id === msg.chat_id
              ? {
                  ...chat,
                  last_message: msg.content,
                  last_message_time: msg.sent_at,
                  unread_count:
                    msg.sender_id !== user.id
                      ? (chat.unread_count ?? 0) + 1
                      : chat.unread_count,
                }
              : chat
          );
          return updatedChats.sort((a, b) =>
            (b.last_message_time ?? "").localeCompare(a.last_message_time ?? "")
          );
        });
      },
      onMessageRead: () => {},
      onMessageUpdate: () => {},
      onMessageDelete: () => {},
    };

    realtimeSubscriptionRef.current =
      chatServiceRef.current.subscribeToUserChatsRealtime(chatIds, handlers);
  }, [user, chats, setChats]);

  useEffect(() => {
    setupRealtimeForChats();
    return () => {
      realtimeSubscriptionRef.current?.unsubscribe();
      chatServiceRef.current?.destroy();
    };
  }, [chats, user]);
  // تحسين 1: فلترة المحادثات مع تحسين البحث
  const filteredChats = useMemo(() => {
    if (!searchQuery.trim()) return chats;

    const query = searchQuery.toLowerCase().trim();
    const searchTerms = query.split(" ").filter((term) => term.length > 0);

    return chats.filter((chat) => {
      const searchableText = [
        chat.other_full_name?.toLowerCase() || "",
        chat.last_message?.toLowerCase() || "",
        chat.other_username?.toLowerCase() || "",
      ].join(" ");

      // البحث يجب أن يتطابق مع جميع الكلمات
      return searchTerms.every((term) => searchableText.includes(term));
    });
  }, [chats, searchQuery]);

  // تحسين 2: مراقبة حالة الاتصال مع debouncing
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const connected = state.isConnected ?? false;

      if (connected !== isConnected) {
        setIsConnected(connected);

        // إذا عاد الاتصال، انتظر قليلاً ثم جلب البيانات
        if (connected && !isConnected) {
          if (fetchTimeoutRef.current) {
            clearTimeout(fetchTimeoutRef.current);
          }
          fetchTimeoutRef.current = setTimeout(() => {
            fetchServerChats(false);
          }, 1000);
        }
      }
    });

    return () => {
      unsubscribe();
      if (fetchTimeoutRef.current) {
        clearTimeout(fetchTimeoutRef.current);
      }
    };
  }, [isConnected]);

  useEffect(() => {
    setupRealtimeForChats();

    return () => {
      if (subscriptionRef.current) {
        subscriptionRef.current.unsubscribe();
        subscriptionRef.current = null;
      }
    };
  }, [chats, user]);

  // تحسين 3: جلب البيانات مع إعادة المحاولة محسنة
  const fetchWithRetry = useCallback(
    async (attempt = 0, isInitial = false) => {
      if (!user) return;

      try {
        const { chats: serverChats, hasMore: more } =
          await ChatService.getChats(user.id, 1, PAGE_SIZE, true);

        // تحديث البيانات
        setChats(serverChats);
        setHasMore(more);
        setPage(1);
        setRetryCount(0);

        // جلب عدد الرسائل غير المقروءة بشكل منفصل
        InteractionManager.runAfterInteractions(async () => {
          try {
            const unreadMap = await ChatService.fetchUnreadCounts(user.id);
            setChats((prevChats) =>
              prevChats.map((chat) => ({
                ...chat,
                unread_count: unreadMap[chat.chat_id] || 0,
              }))
            );
          } catch (error) {
            console.warn("Failed to fetch unread counts:", error);
          }
        });
      } catch (error) {
        console.error(`Fetch attempt ${attempt + 1} failed:`, error);

        if (attempt < MAX_RETRIES) {
          const delay = Math.min(1000 * Math.pow(2, attempt), 10000); // Exponential backoff
          setRetryCount(attempt + 1);

          if (retryTimeoutRef.current) {
            clearTimeout(retryTimeoutRef.current);
          }

          retryTimeoutRef.current = setTimeout(() => {
            fetchWithRetry(attempt + 1, isInitial);
          }, delay);
        } else {
          console.error("Max retries reached");
          setRetryCount(0);

          // إذا فشلت المحاولة الأولى، حاول تحميل البيانات المخبأة
          if (isInitial) {
            await loadCachedChatsFirst();
          }
        }
      }
    },
    [user, setChats]
  );

  // تحسين 4: تحميل المحادثات المخبأة محسن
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
        setInitialLoading(false);
        return true;
      }
    } catch (error) {
      console.error("❌ Failed to load cached chats:", error);
    }

    setInitialLoading(false);
    return false;
  }, [user, setChats]);

  // تحسين 5: جلب أحدث البيانات من الخادم محسن
  const fetchServerChats = useCallback(
    async (forceRefresh = true) => {
      if (!user || !isConnected) return;

      const now = Date.now();
      if (
        !forceRefresh &&
        now - lastRefreshRef.current < MIN_REFRESH_INTERVAL
      ) {
        return;
      }
      lastRefreshRef.current = now;

      setRefreshing(true);
      try {
        await fetchWithRetry(0, false);
      } finally {
        setRefreshing(false);
      }
    },
    [user, isConnected, fetchWithRetry]
  );

  // تحسين 6: التهيئة الأولية محسنة
  const initChats = useCallback(async () => {
    if (!user) return;

    // تحميل البيانات المخبأة أولاً
    const hasCachedData = await loadCachedChatsFirst();

    // إذا لم توجد بيانات مخبأة، جلب من الخادم مباشرة
    if (!hasCachedData && isConnected) {
      setInitialLoading(true);
      await fetchWithRetry(0, true);
      setInitialLoading(false);
    } else if (hasCachedData) {
      // إذا وجدت بيانات مخبأة، جلب التحديثات في الخلفية
      InteractionManager.runAfterInteractions(() => {
        fetchServerChats(false);
      });
    }
  }, [
    user,
    loadCachedChatsFirst,
    fetchServerChats,
    isConnected,
    fetchWithRetry,
  ]);

  // تحسين 7: معالجة الضغط على المحادثة محسنة
  const handleChatPress = useCallback(
    (item: ChatSummary) => {
      Keyboard.dismiss();

      // تحديث عدد الرسائل غير المقروءة فوراً للتجربة السريعة
      if (item.unread_count > 0) {
        setChats((prev) =>
          prev.map((chat) =>
            chat.chat_id === item.chat_id ? { ...chat, unread_count: 0 } : chat
          )
        );
      }

      push(`/screens/ChatRoom/${item.chat_id}`);
    },
    [push, setChats, user]
  );

  // تحسين 8: حذف المحادثة محسن
  const handleDeleteChat = useCallback(
    async (chatId: string) => {
      try {
        // التحديث المحلي الفوري
        setChats((prev) => prev.filter((chat) => chat.chat_id !== chatId));

        // إغلاق وإزالة المرجع
        const swipeableRef = swipeableRefs.current.get(chatId);
        if (swipeableRef) {
          swipeableRef.close();
          swipeableRefs.current.delete(chatId);
        }

        // الحذف من الخادم في الخلفية
        await ChatService.deleteChatForUser(chatId, user?.id || "");
      } catch (error) {
        console.error("Failed to delete chat:", error);

        // إعادة جلب البيانات في حالة الفشل
        fetchServerChats(false);
      }
    },
    [user, setChats, fetchServerChats]
  );

  // تحسين 9: تحميل المزيد محسن
  const loadMoreChats = useCallback(async () => {
    if (!user || loading || !hasMore || !isConnected || searchQuery.trim()) {
      return;
    }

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

        // تجنب الازدواجية
        setChats((prev) => {
          const existingIds = new Set(prev.map((chat) => chat.chat_id));
          const uniqueNewChats = newChats.filter(
            (chat) => !existingIds.has(chat.chat_id)
          );
          return [...prev, ...uniqueNewChats];
        });
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error("Failed to load more chats:", error);
      // لا تغير hasMore في حالة الخطأ
    } finally {
      setLoading(false);
    }
  }, [user, page, hasMore, loading, setChats, isConnected, searchQuery]);

  // تحسين 10: إغلاق Swipeables محسن
  const closeOtherSwipeables = useCallback((currentChatId?: string) => {
    swipeableRefs.current.forEach((ref, chatId) => {
      if (ref && chatId !== currentChatId) {
        try {
          ref.close();
        } catch (error) {
          // تجاهل الخطأ إذا كان المرجع غير صالح
          console.warn("Failed to close swipeable:", error);
        }
      }
    });
  }, []);

  // تحسين 11: معالجة مرجع Swipeable محسن
  const handleSwipeableRef = useCallback(
    (chatId: string, ref: SwipeableRef | null) => {
      if (ref) {
        swipeableRefs.current.set(chatId, ref);
      } else {
        swipeableRefs.current.delete(chatId);
      }
    },
    []
  );

  // تحسين 12: معالجة نهاية القائمة محسنة
  const handleEndReached = useCallback(() => {
    if (!onEndReachedCalledDuringMomentum.current && !searchQuery.trim()) {
      loadMoreChats();
      onEndReachedCalledDuringMomentum.current = true;
    }
  }, [loadMoreChats, searchQuery]);

  // تحسين 13: معالجة بداية التمرير
  const handleMomentumScrollBegin = useCallback(() => {
    onEndReachedCalledDuringMomentum.current = false;
  }, []);

  // تحسين 14: دالة البحث محسنة
  const handleSearchQueryChange = useCallback((query: string) => {
    setSearchQuery(query);

    // إعادة تعيين الصفحة وhasMore عند البحث
    if (query.trim()) {
      setHasMore(false);
    } else {
      setHasMore(true);
    }
  }, []);

  // تحسين 15: تنظيف الموارد عند إلغاء المكون
  useEffect(() => {
    return () => {
      if (fetchTimeoutRef.current) {
        clearTimeout(fetchTimeoutRef.current);
      }
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
      swipeableRefs.current.clear();
    };
  }, []);

  return {
    // States
    loading,
    initialLoading,
    refreshing,
    searchQuery,
    setSearchQuery: handleSearchQueryChange,
    isConnected,
    retryCount,
    hasMore,
    chats,
    filteredChats,

    // Functions
    initChats,
    fetchServerChats,
    handleChatPress,
    handleDeleteChat,
    loadMoreChats,
    closeOtherSwipeables,
    handleSwipeableRef,
    handleEndReached,
    handleMomentumScrollBegin,

    // Refs
    prevUserIdRef,
    isScreenFocusedRef,
  };
};
