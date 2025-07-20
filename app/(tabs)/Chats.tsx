// screens/Chats.tsx - محسن للأداء
import * as Haptics from "expo-haptics";
import { useFocusEffect, useRouter } from "expo-router";
import React, { memo, useCallback, useEffect, useMemo } from "react";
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
import { useAuth } from "@/hooks/useAuth";
import { useChatList } from "@/hooks/useChatList";
import { useResponsive } from "@/hooks/useResponsive";
import { ChatSummary } from "@/types/ChatList";
import { MAX_RETRIES, REFRESH_INTERVAL } from "@/utils/helper";
import { debounce } from "lodash";

// تحسين 1: إنشاء مكونات memo للعناصر الثابتة
const MemoizedOfflineIndicator = memo(OfflineIndicator);
const MemoizedGuestPrompt = memo(GuestPrompt);
const MemoizedSearchBar = memo(SearchBar);
const MemoizedChatSkeleton = memo(ChatSkeleton);

// تحسين 2: دالة تنظيف البيانات خارج المكون
function sanitizeChatData(data: ChatSummary[]): ChatItem[] {
  return data.map((chat) => ({
    ...chat,
    other_profile_image: chat.other_profile_image ?? undefined,
    other_name: chat.other_name ?? "Unknown", // ✅ اسم بديل عند عدم وجود اسم
    chat_id: chat.chat_id ?? `${chat.other_user_id}`, // fallback آمن
    last_message: chat.last_message ?? "",
    last_message_time: chat.last_message_time ?? "",
  }));
}

// تحسين 3: مكون LoadingFooter منفصل
const LoadingFooter = memo(
  ({
    loading,
    hasMore,
    filteredChatsLength,
    searchQuery,
    lang,
  }: {
    loading: boolean;
    hasMore: boolean;
    filteredChatsLength: number;
    searchQuery: string;
    lang: string;
  }) => {
    if (loading) {
      return (
        <View style={{ padding: 16 }}>
          <ActivityIndicator size="small" color="#666" />
        </View>
      );
    }

    if (!hasMore && filteredChatsLength > 0 && !searchQuery) {
      return (
        <Text className="text-center py-4 text-gray-500">
          {lang === "ar" ? "تم عرض جميع المحادثات" : "All chats loaded"}
        </Text>
      );
    }

    if (searchQuery && filteredChatsLength === 0) {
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

// تحسين 4: مكون RetryIndicator منفصل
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
  const router = useRouter();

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
  } = useChatList(user, router);

  const insets = useSafeAreaInsets();

  const {
    height: screenHeight,
    isSmallScreen,
    isLargeScreen,
  } = useResponsive();
  const TABSBUTONSAREAE = useMemo(() => {
    if (isSmallScreen) return 100;
    if (isLargeScreen) return 80;
    return Math.min(Math.max(screenHeight * 0.22, 100), 60); // متوازن
  }, [screenHeight, isSmallScreen, isLargeScreen]);

  // تحسين 5: تحسين debounced search
  const debouncedSearch = useMemo(
    () =>
      debounce((query: string) => {
        setSearchQuery(query);
      }, 300),
    [setSearchQuery]
  );

  // ✅ هذه تبقى فوق أي شرط
  const sanitizedChats = useMemo(() => sanitizeChatData(chats), [chats]);
  const sanitizedFiltered = useMemo(
    () => sanitizeChatData(filteredChats),
    [filteredChats]
  );
  const displayedChats = useMemo(() => {
    return searchQuery.trim() ? sanitizedFiltered : sanitizedChats;
  }, [searchQuery, sanitizedFiltered, sanitizedChats]);

  // تحسين 6: handleRefresh محسن
  const handleRefresh = useCallback(async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // تجاهل الخطأ إذا كان الجهاز لا يدعم Haptics
    }
    await fetchServerChats(false);
  }, [fetchServerChats]);

  // تحسين 7: useFocusEffect محسن
  useFocusEffect(
    useCallback(() => {
      isScreenFocusedRef.current = true;

      // جلب البيانات الأولي
      fetchServerChats(false);

      // إعداد التحديث الدوري
      const interval = setInterval(() => {
        if (isScreenFocusedRef.current && isConnected) {
          fetchServerChats(false);
        }
      }, REFRESH_INTERVAL);

      return () => {
        isScreenFocusedRef.current = false;
        clearInterval(interval);
      };
    }, [fetchServerChats, isConnected])
  );

  useEffect(() => {
    return () => {
      debouncedSearch.cancel(); // تنظيف عند unmount
    };
  }, [debouncedSearch]);

  // تحسين 8: useEffect محسن لتغيير المستخدم
  useEffect(() => {
    if (!user || user.id === prevUserIdRef.current) return;

    prevUserIdRef.current = user.id;
    initChats();
  }, [user?.id, initChats]); // تعديل dependency array

  // تحسين 9: دوال FlatList محسنة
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

  // تحسين 10: مكون البيانات الهيكلية للتحميل
  const renderSkeletonItem = useCallback(() => <MemoizedChatSkeleton />, []);
  const skeletonData = useMemo(() => Array(8).fill(null), []);
  const skeletonKeyExtractor = useCallback(
    (_: unknown, index: number) => `skeleton-${index}`,
    []
  );

  // تحسين 12: حفظ props للمكونات الثابتة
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
      filteredChatsLength: filteredChats.length,
      searchQuery,
      lang,
    }),
    [loading, hasMore, filteredChats.length, searchQuery, lang]
  );

  const retryProps = useMemo(
    () => ({
      retryCount,
      lang,
    }),
    [retryCount, lang]
  );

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
          // تحسين خصائص FlatList للتحميل
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          windowSize={10}
          removeClippedSubviews={false} // تعطيل للهياكل الوهمية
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
          paddingBottom: TABSBUTONSAREAE,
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
          paddingBottom: TABSBUTONSAREAE,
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
          paddingBottom: TABSBUTONSAREAE,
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
          // تحسين خصائص FlatList للأداء
          initialNumToRender={10}
          maxToRenderPerBatch={5}
          windowSize={10}
          removeClippedSubviews={Platform.OS === "android" ? false : true}
          // خصائص التحديث
          refreshing={false} // يخفي المؤشر
          onRefresh={handleRefresh} // يحتفظ بالوظيفة
          // خصائص التمرير اللانهائي
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.2}
          onMomentumScrollBegin={handleMomentumScrollBegin}
          // خصائص أخرى
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          // تحسين: استخدام مكون Footer محسن
          ListFooterComponent={<LoadingFooter {...footerProps} />}
        />
      </View>
    </GestureHandlerRootView>
  );
};

export default Chats;
