// hooks/useChatListNoRealtime.ts
import { ChatService } from "@/lib/services/chat-list-service";
import { useChatListStore } from "@/stores/useChatListStore";
import { ChatSummary, SwipeableRef, UseChatListReturn } from "@/types/ChatList";
import { MAX_RETRIES, MIN_REFRESH_INTERVAL, PAGE_SIZE } from "@/utils/helper";
import { useSafeNavigate } from "@/utils/useSafeNavigate";
import NetInfo from "@react-native-community/netinfo";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { InteractionManager, Keyboard } from "react-native";

export interface User {
  id: string;
}

export const useChatListNoRealtime = (user: User | null): UseChatListReturn => {
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isConnected, setIsConnected] = useState(true);
  const [retryCount, setRetryCount] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const chats = useChatListStore((state) => state.chats);
  const setChats = useChatListStore((state) => state.setChats);

  const swipeableRefs = useRef(new Map<string, SwipeableRef>());
  const fetchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { push } = useSafeNavigate();
  const lastRefreshRef = useRef(0);

  // فلترة المحادثات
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

      return searchTerms.every((term) => searchableText.includes(term));
    });
  }, [chats, searchQuery]);

  // مراقبة الشبكة
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const connected = state.isConnected ?? false;
      if (connected !== isConnected) {
        setIsConnected(connected);
        if (connected && !isConnected) {
          if (fetchTimeoutRef.current) clearTimeout(fetchTimeoutRef.current);
          fetchTimeoutRef.current = setTimeout(() => {
            fetchServerChats(false);
          }, 1000);
        }
      }
    });
    return () => {
      unsubscribe();
      if (fetchTimeoutRef.current) clearTimeout(fetchTimeoutRef.current);
    };
  }, [isConnected]);

  // جلب البيانات مع retry
  const fetchWithRetry = useCallback(
    async (attempt = 0, isInitial = false) => {
      if (!user) return;

      try {
        const { chats: serverChats, hasMore: more } =
          await ChatService.getChats(user.id, 1, PAGE_SIZE, true);

        setChats(serverChats);
        setHasMore(more);
        setPage(1);
        setRetryCount(0);
      } catch (error) {
        if (attempt < MAX_RETRIES) {
          const delay = Math.min(1000 * Math.pow(2, attempt), 10000);
          setRetryCount(attempt + 1);
          if (retryTimeoutRef.current) clearTimeout(retryTimeoutRef.current);
          retryTimeoutRef.current = setTimeout(() => {
            fetchWithRetry(attempt + 1, isInitial);
          }, delay);
        } else {
          setRetryCount(0);
          if (isInitial) loadCachedChatsFirst();
        }
      }
    },
    [user, setChats]
  );

  // تحميل البيانات المخبأة
  const loadCachedChatsFirst = useCallback(async () => {
    if (!user) return false;
    try {
      const { chats: cachedChats } = await ChatService.getChats(
        user.id,
        1,
        PAGE_SIZE,
        false
      );
      if (cachedChats.length > 0) setChats(cachedChats);
      return cachedChats.length > 0;
    } catch {
      return false;
    } finally {
      setInitialLoading(false);
    }
  }, [user, setChats]);

  // جلب البيانات من السيرفر
  const fetchServerChats = useCallback(
    async (forceRefresh = true) => {
      if (!user || !isConnected) return;
      const now = Date.now();
      if (!forceRefresh && now - lastRefreshRef.current < MIN_REFRESH_INTERVAL)
        return;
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

  // التهيئة الأولية
  const initChats = useCallback(async () => {
    if (!user) return;
    const hasCachedData = await loadCachedChatsFirst();
    if (!hasCachedData && isConnected) {
      setInitialLoading(true);
      await fetchWithRetry(0, true);
      setInitialLoading(false);
    } else if (hasCachedData) {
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

  // الضغط على المحادثة
  const handleChatPress = useCallback(
    (item: ChatSummary) => {
      Keyboard.dismiss();
      if (item.unread_count > 0) {
        setChats((prev) =>
          prev.map((chat) =>
            chat.chat_id === item.chat_id ? { ...chat, unread_count: 0 } : chat
          )
        );
      }
      push(`/screens/ChatRoom/${item.chat_id}`);
    },
    [push, setChats]
  );

  // حذف المحادثة
  const handleDeleteChat = useCallback(
    async (chatId: string) => {
      setChats((prev) => prev.filter((chat) => chat.chat_id !== chatId));
      const swipeableRef = swipeableRefs.current.get(chatId);
      if (swipeableRef) {
        swipeableRef.close();
        swipeableRefs.current.delete(chatId);
      }
      await ChatService.deleteChatForUser(chatId, user?.id || "");
    },
    [user, setChats]
  );

  const loadMoreChats = useCallback(async () => {
    if (!user || loading || !hasMore || !isConnected || searchQuery.trim())
      return;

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
        setChats((prev) => {
          const existingIds = new Set(prev.map((chat) => chat.chat_id));
          return [
            ...prev,
            ...newChats.filter((c) => !existingIds.has(c.chat_id)),
          ];
        });
      } else setHasMore(false);
    } finally {
      setLoading(false);
    }
  }, [user, page, hasMore, loading, setChats, isConnected, searchQuery]);

  const handleSearchQueryChange = useCallback((query: string) => {
    setSearchQuery(query);
    setHasMore(!query.trim());
  }, []);

  const handleEndReached = useCallback(() => {
    if (!searchQuery.trim()) loadMoreChats();
  }, [loadMoreChats, searchQuery]);

  const handleMomentumScrollBegin = useCallback(() => {}, []);

  const handleSwipeableRef = useCallback(
    (chatId: string, ref: SwipeableRef | null) => {
      if (ref) swipeableRefs.current.set(chatId, ref);
      else swipeableRefs.current.delete(chatId);
    },
    []
  );

  const closeOtherSwipeables = useCallback((currentChatId?: string) => {
    swipeableRefs.current.forEach((ref, chatId) => {
      if (ref && chatId !== currentChatId) ref.close();
    });
  }, []);

  useEffect(() => {
    return () => {
      if (fetchTimeoutRef.current) clearTimeout(fetchTimeoutRef.current);
      if (retryTimeoutRef.current) clearTimeout(retryTimeoutRef.current);
      swipeableRefs.current.clear();
    };
  }, []);

  return {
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
    initChats,
    fetchServerChats,
    handleChatPress,
    handleDeleteChat,
    loadMoreChats,
    closeOtherSwipeables,
    handleSwipeableRef,
    handleEndReached,
    handleMomentumScrollBegin,
    prevUserIdRef: useRef<string | null>(null),
    isScreenFocusedRef: useRef(true),
  };
};
