// screens/Chats.tsx - محسن للتحديث التلقائي
import * as Haptics from "expo-haptics";
import { useFocusEffect } from "expo-router";
import React, { memo, useCallback, useEffect, useMemo, useRef } from "react";
import {
  ActivityIndicator,
  FlatList,
  ListRenderItem,
  ListRenderItemInfo,
  Platform,
  Text,
  View,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import { GuestPrompt } from "@/components/Auth/GuestPrompt";
import ChatListItem, { ChatItem } from "@/components/ChatList/ChatListItem";
import ChatSkeleton from "@/components/ChatList/ChatSkeleton";
import OfflineIndicator from "@/components/ChatList/OfflineIndicator";
import SearchBar from "@/components/ChatList/SearchBar";
import NotfoundPage from "@/components/ui/NotfoundPage";
import { translationChats } from "@/constants/langs/ChatsLang";
import { useTabBarHeight } from "@/hooks/TabBarHeightContext";
import { useAuth } from "@/hooks/useAuth";
import { useChatListNoRealtime } from "@/hooks/useChatList";
import { useResponsive } from "@/hooks/useResponsive";
import { ChatSummary } from "@/types/ChatList";
import { MAX_RETRIES } from "@/utils/helper";
import { debounce } from "lodash";

// ✅ تحديد فترة التحديث لـ 5 ثواني
const REFRESH_INTERVAL = 5000; // 5 ثواني
const BACKGROUND_REFRESH_INTERVAL = 15000; // 15 ثانية في الخلفية

// مكونات memo للعناصر الثابتة
const MemoizedOfflineIndicator = memo(OfflineIndicator);
const MemoizedGuestPrompt = memo(GuestPrompt);
const MemoizedSearchBar = memo(SearchBar);
const MemoizedChatSkeleton = memo(ChatSkeleton);

// دالة تنظيف البيانات
function sanitizeChatData(data: ChatSummary[]): ChatItem[] {
  return data.map((chat) => ({
    ...chat,
    other_profile_image: chat.other_profile_image ?? undefined,
    other_name: chat.other_name ?? "Unknown",
    chat_id: chat.chat_id ?? `${chat.other_user_id}`,
    last_message: chat.last_message ?? "",
    last_message_time: chat.last_message_time ?? "",
  }));
}

// ✅ مكون LoadingFooter محسن
const LoadingFooter = memo(
  ({
    loading,
    hasMore,
    chatsLength,
    searchQuery,
    lang,
    lastUpdate,
  }: {
    loading: boolean;
    hasMore: boolean;
    chatsLength: number;
    searchQuery: string;
    lang: string;
    lastUpdate?: Date;
  }) => {
    if (loading) {
      return (
        <View style={{ padding: 16 }}>
          <ActivityIndicator size="small" color="#666" />
        </View>
      );
    }

    if (!hasMore && chatsLength > 0 && !searchQuery) {
      return (
        <View>
          <Text className="text-center py-4 text-gray-500">
            {lang === "ar" ? "تم عرض جميع المحادثات" : "All chats loaded"}
          </Text>
          {lastUpdate && (
            <Text className="text-center text-xs text-gray-400 pb-2">
              {lang === "ar" ? "آخر تحديث: " : "Last update: "}
              {lastUpdate.toLocaleTimeString()}
            </Text>
          )}
        </View>
      );
    }

    if (searchQuery && chatsLength === 0) {
      return (
        <View className="py-8">
          <Text className="text-center text-gray-500">
            {lang === "ar" ? "لا توجد نتائج للبحث" : "No search results"}
          </Text>
        </View>
      );
    }

    return null;
  }
);

// مكون RetryIndicator
const RetryIndicator = memo(
  ({ retryCount, lang }: { retryCount: number; lang: string }) => {
    if (retryCount <= 0) return null;

    return (
      <View className="bg-yellow-100 px-4 py-2">
        <Text className="text-yellow-800 text-center text-sm">
          {lang === "ar"
            ? `محاولة إعادة الاتصال ${retryCount}/${MAX_RETRIES}...`
            : `Retrying ${retryCount}/${MAX_RETRIES}...`}
        </Text>
      </View>
    );
  }
);

const Chats: React.FC = () => {
  const { lang, user } = useAuth();

  // ✅ refs لتتبع حالة التحديث
  const intervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastUpdateRef = useRef<Date>(new Date());
  const isAutoUpdatingRef = useRef<boolean>(false);

  const isGuest = !user || user.isGuest;
  const t = translationChats[lang] || translationChats.ar;

  const {
    loading,
    initialLoading,
    refreshing,
    searchQuery,
    setSearchQuery,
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
    prevUserIdRef,
    isScreenFocusedRef,
  } = useChatListNoRealtime(user);

  const insets = useSafeAreaInsets();
  const {
    height: screenHeight,
    isSmallScreen,
    isLargeScreen,
  } = useResponsive();

  const { height } = useTabBarHeight();

  // ✅ تحسين debounced search
  const debouncedSearch = useMemo(
    () =>
      debounce((query: string) => {
        setSearchQuery(query);
      }, 200), // تقليل التأخير لـ 200ms
    [setSearchQuery]
  );

  // ✅ معالجة البيانات
  const sanitizedChats = useMemo(() => sanitizeChatData(chats), [chats]);
  const sanitizedFiltered = useMemo(
    () => sanitizeChatData(filteredChats),
    [filteredChats]
  );

  // ✅ تحسين displayedChats - يعرض الرسائل الجديدة حتى مع البحث
  const displayedChats = useMemo(() => {
    const baseChats = searchQuery.trim() ? sanitizedFiltered : sanitizedChats;

    // ترتيب حسب آخر رسالة
    return baseChats.sort((a, b) => {
      const timeA = new Date(a.last_message_time || 0).getTime();
      const timeB = new Date(b.last_message_time || 0).getTime();
      return timeB - timeA; // الأحدث أولاً
    });
  }, [searchQuery, sanitizedFiltered, sanitizedChats]);

  // ✅ دالة التحديث التلقائي المحسنة
  const startAutoUpdate = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    const updateFunction = async () => {
      if (
        !isScreenFocusedRef.current ||
        !isConnected ||
        isAutoUpdatingRef.current
      ) {
        return;
      }

      try {
        isAutoUpdatingRef.current = true;
        console.log(
          "🔄 Auto-updating chats...",
          new Date().toLocaleTimeString()
        );

        await fetchServerChats(false);
        lastUpdateRef.current = new Date();

        console.log(
          "✅ Auto-update completed",
          lastUpdateRef.current.toLocaleTimeString()
        );
      } catch (error) {
        console.error("❌ Auto-update failed:", error);
      } finally {
        isAutoUpdatingRef.current = false;
      }
    };

    // تحديث فوري عند البداية
    updateFunction();

    // تحديد الفترة بناءً على حالة الشاشة
    const interval = isScreenFocusedRef.current
      ? REFRESH_INTERVAL
      : BACKGROUND_REFRESH_INTERVAL;

    intervalRef.current = setInterval(updateFunction, interval);
  }, [fetchServerChats, isConnected]);

  // ✅ إيقاف التحديث التلقائي
  const stopAutoUpdate = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    isAutoUpdatingRef.current = false;
  }, []);

  // ✅ تحسين handleRefresh
  const handleRefresh = useCallback(async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // تجاهل خطأ Haptics
    }

    stopAutoUpdate(); // إيقاف التحديث التلقائي مؤقتاً
    await fetchServerChats(false);
    lastUpdateRef.current = new Date();
    startAutoUpdate(); // إعادة تشغيل التحديث التلقائي
  }, [fetchServerChats, startAutoUpdate, stopAutoUpdate]);

  // ✅ useFocusEffect محسن
  useFocusEffect(
    useCallback(() => {
      console.log("📱 Screen focused - starting auto update");
      isScreenFocusedRef.current = true;

      // بدء التحديث التلقائي
      startAutoUpdate();

      return () => {
        console.log("📱 Screen unfocused - stopping auto update");
        isScreenFocusedRef.current = false;
        stopAutoUpdate();
      };
    }, [startAutoUpdate, stopAutoUpdate])
  );

  // تنظيف عند unmount
  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
      stopAutoUpdate();
    };
  }, [debouncedSearch, stopAutoUpdate]);

  // تحسين useEffect لتغيير المستخدم
  useEffect(() => {
    if (!user || user.id === prevUserIdRef.current) return;

    prevUserIdRef.current = user.id;
    stopAutoUpdate();
    initChats();

    // إعادة بدء التحديث بعد تهيئة المحادثات
    setTimeout(() => {
      if (isScreenFocusedRef.current) {
        startAutoUpdate();
      }
    }, 1000);
  }, [user?.id, initChats, startAutoUpdate, stopAutoUpdate]);

  // ✅ تتبع تغييرات الاتصال
  useEffect(() => {
    if (isConnected && isScreenFocusedRef.current) {
      startAutoUpdate();
    } else {
      stopAutoUpdate();
    }
  }, [isConnected, startAutoUpdate, stopAutoUpdate]);

  // دوال FlatList
  const keyExtractor = useCallback((item: ChatItem) => item.chat_id, []);

  const getItemLayout = useCallback(
    (data: ArrayLike<ChatItem> | null | undefined, index: number) => ({
      length: 76,
      offset: 76 * index,
      index,
    }),
    []
  );

  const renderItem: ListRenderItem<ChatItem> = useCallback(
    ({ item }: ListRenderItemInfo<ChatItem>) => (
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

  const renderSkeletonItem = useCallback(() => <MemoizedChatSkeleton />, []);
  const skeletonData = useMemo(() => Array(8).fill(null), []);
  const skeletonKeyExtractor = useCallback(
    (_: unknown, index: number) => `skeleton-${index}`,
    []
  );

  // حفظ props للمكونات
  const offlineProps = useMemo(
    () => ({
      isVisible: !isConnected,
      lang,
    }),
    [isConnected, lang]
  );

  const searchBarProps = useMemo(
    () => ({
      searchQuery,
      onSearchChange: debouncedSearch,
      placeholder: t.searchPlaceholder || "Search chats...",
      lang,
    }),
    [searchQuery, debouncedSearch, t.searchPlaceholder, lang]
  );

  const guestPromptProps = useMemo(
    () => ({
      messageKey: "messageUsers" as const,
      icon: "chatbubble-outline" as const,
      lang,
    }),
    [lang]
  );

  const footerProps = useMemo(
    () => ({
      loading,
      hasMore,
      chatsLength: displayedChats.length,
      searchQuery,
      lang,
      lastUpdate: lastUpdateRef.current,
    }),
    [loading, hasMore, displayedChats.length, searchQuery, lang]
  );

  const retryProps = useMemo(
    () => ({
      retryCount,
      lang,
    }),
    [retryCount, lang]
  );

  // ✅ إضافة تتبع للتحديثات
  useEffect(() => {
    console.log(
      "📊 Chats updated:",
      chats.length,
      "items at",
      new Date().toLocaleTimeString()
    );
  }, [chats]);

  // معالجة حالة التحميل الأولي
  if (initialLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#ffffff" }}>
        <MemoizedOfflineIndicator {...offlineProps} />
        <FlatList
          data={skeletonData}
          keyExtractor={skeletonKeyExtractor}
          renderItem={renderSkeletonItem}
          showsVerticalScrollIndicator={false}
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          windowSize={10}
          removeClippedSubviews={false}
        />
      </SafeAreaView>
    );
  }

  // معالجة حالة المستخدم الضيف
  if (isGuest) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#ffffff",
          paddingBottom: height,
        }}
      >
        <MemoizedOfflineIndicator {...offlineProps} />
        <MemoizedGuestPrompt {...guestPromptProps} />
      </View>
    );
  }

  // معالجة حالة عدم وجود محادثات
  if (!chats || (chats.length === 0 && !searchQuery)) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#ffffff",
          paddingTop: insets.top,
          paddingBottom: height,
        }}
      >
        <MemoizedOfflineIndicator {...offlineProps} />
        <MemoizedSearchBar {...searchBarProps} />
        <NotfoundPage text={t.noChats} lang={lang} />
      </View>
    );
  }

  // العرض الرئيسي
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View
        style={{
          flex: 1,
          backgroundColor: "#ffffff",
          paddingTop: insets.top,
          paddingBottom: height,
        }}
      >
        <MemoizedOfflineIndicator {...offlineProps} />
        <MemoizedSearchBar {...searchBarProps} />
        <RetryIndicator {...retryProps} />

        <FlatList
          data={displayedChats}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          getItemLayout={getItemLayout}
          initialNumToRender={10}
          maxToRenderPerBatch={5}
          windowSize={10}
          removeClippedSubviews={Platform.OS === "android" ? false : true}
          refreshing={false}
          onRefresh={handleRefresh}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.2}
          onMomentumScrollBegin={handleMomentumScrollBegin}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          ListFooterComponent={<LoadingFooter {...footerProps} />}
        />
      </View>
    </GestureHandlerRootView>
  );
};

export default Chats;
