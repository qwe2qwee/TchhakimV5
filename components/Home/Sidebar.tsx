import { formatRelativeTime } from "@/constants";
import { translationSidebar } from "@/constants/langs/HomeLang";
import { useAuthData } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import { getUserPresence } from "@/lib/supabaseAPIS/Auth";
import { useAuthStore } from "@/stores/useAuthStore";
import { useProductDetailsNStore } from "@/stores/usePradcutN";
import { useProductDetailsStore } from "@/stores/useProductDetails";
import { SidebarMessage, UserPresence } from "@/types/home";
import { useSafeNavigate } from "@/utils/useSafeNavigate";
import { Image } from "expo-image";
import { useNavigation } from "expo-router";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Animated,
  FlatList,
  InteractionManager,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import IsSideGuest from "./IsSideGuest";

// Constants - خارج الكومبوننت لتجنب إعادة التعريف
const PLACEHOLDER_IMAGE = "https://via.placeholder.com/48";

// دالة فحص صحة الرابط
const isValidImageUrl = (url: string): boolean => {
  try {
    const urlObj = new URL(url);
    return urlObj.protocol === "http:" || urlObj.protocol === "https:";
  } catch {
    return false;
  }
};

// Overlay Component - مكون مستقل للتحسين
const Overlay = React.memo<{ onPress: () => void; styles: any }>(
  ({ onPress, styles }) => (
    <TouchableOpacity
      style={styles.overlay}
      onPress={onPress}
      activeOpacity={1}
      accessible={true}
      accessibilityLabel="اغلاق الشريط الجانبي"
      accessibilityRole="button"
    />
  )
);

Overlay.displayName = "Overlay";

// MessageItem منفصل لتحسين الأداء
const MessageItem = React.memo<{
  item: SidebarMessage;
  presence: UserPresence | undefined;
  onPress: (
    messageId: string,
    relatedId: string,
    type: "product" | "chat"
  ) => void;
  styles: any;
}>(({ item, presence, onPress, styles }) => {
  const handlePress = useCallback(() => {
    onPress(item.id, item.productId, item.sourceType);
  }, [item.id, item.productId, item.sourceType, onPress]);

  // فحص صحة الصورة واستخدام placeholder عند الحاجة
  const avatarSource = useMemo(() => {
    const imageUrl =
      item.senderPhoto && isValidImageUrl(item.senderPhoto)
        ? item.senderPhoto
        : PLACEHOLDER_IMAGE;
    return { uri: imageUrl };
  }, [item.senderPhoto]);

  const messageItemStyle = useMemo(
    () => [
      styles.messageItem,
      {
        backgroundColor: item.unread ? "#fff5f3" : "transparent",
        borderLeftWidth: item.unread ? 4 : 0,
        borderLeftColor: "#FF6E4E",
      },
    ],
    [item.unread, styles.messageItem]
  );

  const senderNameStyle = useMemo(
    () => [
      styles.senderName,
      {
        fontWeight: item.unread ? "600" : "500",
      },
    ],
    [item.unread, styles.senderName]
  );

  const messageTextStyle = useMemo(
    () => [
      styles.messageText,
      {
        color: item.unread ? "#010035" : "#707070",
      },
    ],
    [item.unread, styles.messageText]
  );

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={messageItemStyle}
      accessible={true}
      accessibilityLabel={`رسالة من ${item.senderName}: ${item.message}`}
      accessibilityRole="button"
    >
      <View style={styles.avatarContainer}>
        <Image
          style={styles.avatar}
          source={avatarSource}
          cachePolicy="memory-disk"
          transition={200}
          placeholder={PLACEHOLDER_IMAGE}
          contentFit="cover"
        />

        {/* Unread indicator */}
        {item.unread && (
          <View
            style={{
              position: "absolute",
              top: -2,
              right: -2,
              width: 12 * styles.scaleFactor,
              height: 12 * styles.scaleFactor,
              borderRadius: 6 * styles.scaleFactor,
              backgroundColor: "#FF6E4E",
            }}
          />
        )}

        {/* Online indicator */}
        {presence && (
          <View
            style={{
              position: "absolute",
              bottom: 2,
              right: 2,
              width: 12 * styles.scaleFactor,
              height: 12 * styles.scaleFactor,
              borderRadius: 6 * styles.scaleFactor,
              backgroundColor: presence.isOnline ? "#4CAF50" : "#9E9E9E",
              borderWidth: 2,
              borderColor: "#FFFFFF",
            }}
          />
        )}
      </View>

      <View style={styles.messageContent}>
        <View style={styles.messageHeader}>
          <Text numberOfLines={1} style={senderNameStyle}>
            {item.senderName}
          </Text>
          <Text style={styles.messageTime}>{item.time}</Text>
        </View>

        <Text numberOfLines={2} style={messageTextStyle}>
          {item.message}
        </Text>

        {/* Last seen indicator */}
        {presence && !presence.isOnline && presence.lastSeen && (
          <Text style={styles.lastSeenText}>
            آخر ظهور: {formatRelativeTime(presence.lastSeen)}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
});

MessageItem.displayName = "MessageItem";

// Header Component - مكون مستقل للهيدر
const SidebarHeader = React.memo<{
  t: any;
  unreadCount: number;
  onClose: () => void;
  styles: any;
}>(({ t, unreadCount, onClose, styles }) => (
  <View style={styles.header}>
    <View style={styles.headerRow}>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Text
          style={styles.headerTitle}
          numberOfLines={1}
          adjustsFontSizeToFit={true}
          minimumFontScale={0.8}
        >
          {t.messages}
        </Text>
        {unreadCount > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
          </View>
        )}
      </View>
      <TouchableOpacity
        onPress={onClose}
        style={styles.closeButton}
        accessible={true}
        accessibilityLabel="اغلاق الشريط الجانبي"
        accessibilityRole="button"
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Text style={styles.closeButtonText}>✕</Text>
      </TouchableOpacity>
    </View>
    <Text
      style={styles.subtitle}
      numberOfLines={1}
      adjustsFontSizeToFit={true}
      minimumFontScale={0.8}
    >
      {t.stay_connected}
    </Text>
  </View>
));

SidebarHeader.displayName = "SidebarHeader";

const Sidebar = React.memo(() => {
  const { lang } = useAuthData();
  const t = translationSidebar[lang];
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
      const { push } = useSafeNavigate();
  

  // استخدام useWindowDimensions للحصول على أبعاد ديناميكية
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  // إضافة ref للتحقق من حالة الكومبوننت
  const isMountedRef = useRef(true);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Get the actual sidebar state from store
  const issidebarOpen = useAuthStore((state) => state.sidebarOpen);
  const setSidebarOpen = useAuthStore((state) => state.setSidebarOpen);
  const { setProductId, clear } = useProductDetailsNStore();
  const { clearCurrentProduct } = useProductDetailsStore();
  const user = useAuthStore((state) => state.user);
  const isGuest = !user || user.isGuest;

  // إضافة حالة للأخطاء وحالة التحميل
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Memoize responsive dimensions with dynamic dimensions
  const responsiveStyles = useMemo(() => {
    const isSmallScreen = screenWidth < 375;
    const isMediumScreen = screenWidth >= 375 && screenWidth < 414;
    const isLargeScreen = screenWidth >= 414;

    const sidebarWidth = Math.min(screenWidth * 0.85, 320);
    const scaleFactor = isSmallScreen ? 0.85 : isMediumScreen ? 0.9 : 1.0;
    const headerPaddingTop = insets.top + 20;
    const itemHeight = 80 * scaleFactor; // تعريف itemHeight ديناميكي

    return {
      sidebarWidth,
      scaleFactor,
      itemHeight,
      overlay: {
        position: "absolute" as const,
        left: 0,
        top: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        zIndex: 9901,
      },
      sidebar: {
        position: "absolute" as const,
        top: 0,
        bottom: 0,
        width: sidebarWidth,
        backgroundColor: "#FFFFFF",
        elevation: 12,
        shadowColor: "#000",
        shadowOffset: { width: 2, height: 0 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        paddingBottom: Math.max(screenHeight * 0.1, 80),
        zIndex: 90000,
      },
      header: {
        backgroundColor: "#FF6E4E",
        paddingTop: headerPaddingTop,
        paddingBottom: 20 * scaleFactor,
        paddingHorizontal: 20 * scaleFactor,
      },
      headerRow: {
        flexDirection: "row" as const,
        justifyContent: "space-between" as const,
        alignItems: "center" as const,
        marginBottom: 8 * scaleFactor,
      },
      headerTitle: {
        fontSize: Math.max(22 * scaleFactor, 18),
        fontWeight: "700" as const,
        color: "#ffffff",
        marginRight: 8 * scaleFactor,
      },
      closeButton: {
        paddingHorizontal: 12 * scaleFactor,
        paddingVertical: 8 * scaleFactor,
        borderRadius: 80,
        backgroundColor: "rgba(255, 255, 255, 0.2)",
        minWidth: 40 * scaleFactor,
        minHeight: 40 * scaleFactor,
        justifyContent: "center" as const,
        alignItems: "center" as const,
      },
      closeButtonText: {
        color: "#ffffff",
        fontSize: Math.max(14 * scaleFactor, 12),
        fontWeight: "600" as const,
      },
      subtitle: {
        fontSize: Math.max(14 * scaleFactor, 12),
        color: "rgba(255, 255, 255, 0.8)",
        fontWeight: "400" as const,
      },
      unreadBadge: {
        backgroundColor: "#FF6E4E",
        borderRadius: 12 * scaleFactor,
        paddingHorizontal: 8 * scaleFactor,
        paddingVertical: 2 * scaleFactor,
        minWidth: 24 * scaleFactor,
        alignItems: "center" as const,
      },
      unreadBadgeText: {
        color: "#FFFFFF",
        fontSize: Math.max(12 * scaleFactor, 10),
        fontWeight: "600" as const,
      },
      listHeader: {
        fontSize: Math.max(16 * scaleFactor, 14),
        fontWeight: "600" as const,
        color: "#010035",
        paddingHorizontal: 20 * scaleFactor,
        paddingTop: 16 * scaleFactor,
        paddingBottom: 8 * scaleFactor,
      },
      messageItem: {
        flexDirection: "row" as const,
        padding: 16 * scaleFactor,
      },
      avatar: {
        width: Math.max(48 * scaleFactor, 40),
        height: Math.max(48 * scaleFactor, 40),
        borderRadius: Math.max(24 * scaleFactor, 20),
      },
      avatarContainer: {
        marginRight: 12 * scaleFactor,
        position: "relative" as const,
      },
      messageContent: {
        flex: 1,
      },
      messageHeader: {
        flexDirection: "row" as const,
        justifyContent: "space-between" as const,
        alignItems: "center" as const,
      },
      senderName: {
        flex: 1,
        marginRight: 4 * scaleFactor,
        fontSize: Math.max(14 * scaleFactor, 12),
      },
      messageTime: {
        color: "#707070",
        fontSize: Math.max(12 * scaleFactor, 10),
      },
      messageText: {
        fontSize: Math.max(14 * scaleFactor, 12),
        lineHeight: Math.max(18 * scaleFactor, 16),
        marginTop: 2 * scaleFactor,
      },
      lastSeenText: {
        color: "#9E9E9E",
        fontSize: Math.max(10 * scaleFactor, 8),
        marginTop: 2 * scaleFactor,
      },
      loadingContainer: {
        flex: 1,
        justifyContent: "center" as const,
        alignItems: "center" as const,
        padding: 20 * scaleFactor,
      },
      loadingText: {
        fontSize: Math.max(14 * scaleFactor, 12),
        color: "#707070",
        marginTop: 10 * scaleFactor,
      },
      errorContainer: {
        flex: 1,
        justifyContent: "center" as const,
        alignItems: "center" as const,
        padding: 20 * scaleFactor,
      },
      errorText: {
        fontSize: Math.max(14 * scaleFactor, 12),
        color: "#FF6E4E",
        textAlign: "center" as const,
        marginBottom: 10 * scaleFactor,
      },
      retryButton: {
        backgroundColor: "#FF6E4E",
        paddingHorizontal: 16 * scaleFactor,
        paddingVertical: 8 * scaleFactor,
        borderRadius: 8 * scaleFactor,
      },
      retryButtonText: {
        color: "#FFFFFF",
        fontSize: Math.max(12 * scaleFactor, 10),
        fontWeight: "600" as const,
      },
      emptyContainer: {
        flex: 1,
        justifyContent: "center" as const,
        alignItems: "center" as const,
        padding: 20 * scaleFactor,
      },
      emptyText: {
        fontSize: Math.max(14 * scaleFactor, 12),
        color: "#707070",
        textAlign: "center" as const,
      },
    };
  }, [screenWidth, screenHeight, insets]);

  // تحسين إدارة slideAnim - إعادة إنشاء عند تغيير العرض
  const slideAnim = useMemo(() => {
    return new Animated.Value(
      issidebarOpen ? 0 : -responsiveStyles.sidebarWidth
    );
  }, [responsiveStyles.sidebarWidth]); // إعادة إنشاء عند تغيير العرض

  // Store fetched messages
  const [messages, setMessages] = useState<SidebarMessage[]>([]);
  const [userPresenceMap, setUserPresenceMap] = useState<
    Map<string, UserPresence>
  >(new Map());

  // تنظيف الحالة عند إلغاء تحميل الكومبوننت
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      // إلغاء أي طلبات API جارية
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // تحسين fetchUsersPresence مع استخدام AbortController
  const fetchUsersPresence = useCallback(
    async (userIds: string[]) => {
      if (!isMountedRef.current || userIds.length === 0) return;

      // إنشاء AbortController جديد
      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const presencePromises = userIds.map(async (userId) => {
          const { data, error } = await getUserPresence(userId, lang);
          return {
            userId,
            isOnline: !error ? data?.isOnline : false,
            lastSeen: !error ? data?.lastSeen : null,
          };
        });

        const presenceResults = await Promise.all(presencePromises);

        // فحص الإلغاء قبل التحديث
        if (controller.signal.aborted || !isMountedRef.current) return;

        // تحسين setUserPresenceMap - فقط إذا تغيرت القيم
        setUserPresenceMap((prev) => {
          const newMap = new Map(prev);
          let hasChanged = false;

          presenceResults.forEach(({ userId, isOnline, lastSeen }) => {
            const existing = newMap.get(userId);
            if (
              !existing ||
              existing.isOnline !== !!isOnline ||
              existing.lastSeen !== lastSeen
            ) {
              newMap.set(userId, {
                userId,
                isOnline: !!isOnline,
                lastSeen: lastSeen ?? null,
              });
              hasChanged = true;
            }
          });

          return hasChanged ? newMap : prev;
        });
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Failed to fetch users presence:", error);
          if (isMountedRef.current) {
            setError("فشل في جلب حالة المستخدمين");
          }
        }
      }
    },
    [lang]
  );

  // تحسين fetchSidebarMessages مع AbortController و finally
  const fetchSidebarMessages = useCallback(async () => {
    if (!user?.id || !isMountedRef.current) return;

    setIsLoading(true);
    setError(null);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const { data, error } = await supabase
        .from("uunread_sidebar_messages")
        .select("*")
        .order("time", { ascending: false });

      if (controller.signal.aborted) return;

      if (error) {
        throw new Error(error.message);
      }

      if (!isMountedRef.current) return;

      const allMsgs: SidebarMessage[] = [];
      const senderIds = new Set<string>(); // استخدام Set لتجنب التكرار

      for (const msg of data || []) {
        const senderMessage: SidebarMessage = {
          id: msg.id,
          productId: msg.source_id,
          message: msg.message,
          time: formatRelativeTime(msg.time),
          unread: !msg.is_read,
          senderName: msg.sender_name ?? "مستخدم",
          senderPhoto: msg.sender_image ?? PLACEHOLDER_IMAGE,
          sourceType: msg.is_product ? "product" : "chat",
          senderId: msg.sender_id,
        };

        allMsgs.push(senderMessage);

        if (msg.sender_id) {
          senderIds.add(msg.sender_id);
        }
      }

      if (isMountedRef.current && !controller.signal.aborted) {
        // تحسين setMessages - فقط إذا تغيرت فعلياً
        setMessages((prevMessages) => {
          const isSame =
            prevMessages.length === allMsgs.length &&
            prevMessages.every(
              (msg, index) =>
                msg.id === allMsgs[index]?.id &&
                msg.unread === allMsgs[index]?.unread
            );
          return isSame ? prevMessages : allMsgs;
        });
      }

      // جلب presence للمستخدمين
      if (senderIds.size > 0 && !controller.signal.aborted) {
        await fetchUsersPresence(Array.from(senderIds));
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        console.error("Failed to fetch sidebar messages:", error);
        if (isMountedRef.current) {
          setError("فشل في جلب الرسائل");
        }
      }
    } finally {
      if (isMountedRef.current && !controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, [user?.id, fetchUsersPresence]);

  // دالة إعادة المحاولة
  const handleRetry = useCallback(() => {
    fetchSidebarMessages();
  }, [fetchSidebarMessages]);

  // Auto-close sidebar on navigation
  useEffect(() => {
    const unsubscribe = navigation.addListener("blur", () => {
      setSidebarOpen(false);
    });

    return unsubscribe;
  }, [navigation, setSidebarOpen]);

  // Fetch messages when sidebar opens - مع InteractionManager
  useEffect(() => {
    if (!user?.id) return;
    if (issidebarOpen) {
      InteractionManager.runAfterInteractions(() => {
        fetchSidebarMessages();
      });
    }
  }, [user?.id, issidebarOpen, fetchSidebarMessages]);

  // Animate sidebar when store state changes
  useEffect(() => {
    if (issidebarOpen) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: false,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: -responsiveStyles.sidebarWidth,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  }, [issidebarOpen, slideAnim, responsiveStyles.sidebarWidth]);

  // تحسين handleMessagePress
  const handleMessagePress = useCallback(
    async (messageId: string, relatedId: string, type: "product" | "chat") => {
      if (!isMountedRef.current) return;

      // تحديث الحالة في الـ UI فوراً لتحسين تجربة المستخدم
      setMessages((prevMessages) =>
        prevMessages.map((msg) =>
          msg.id === messageId ? { ...msg, unread: false } : msg
        )
      );

      clearCurrentProduct();
      clear();
      setSidebarOpen(false);

      // التنقل أولاً
      if (type === "product") {
        setProductId(relatedId);
        push(`/screens/ProductDetailsPageN`);
      } else {
        push({
          pathname: "/screens/ChatRoom/[chatId]",
          params: { chatId: relatedId },
        });
      }

      // تحديث قاعدة البيانات في الخلفية
      try {
        const table =
          type === "product" ? "product_thread_messages" : "messages";
        const column = type === "product" ? "message_id" : "id";

        await supabase
          .from(table)
          .update({ unread: false })
          .eq(column, messageId);
      } catch (error) {
        console.error("Failed to update message status:", error);
        // إعادة الحالة إذا فشل التحديث
        if (isMountedRef.current) {
          setMessages((prevMessages) =>
            prevMessages.map((msg) =>
              msg.id === messageId ? { ...msg, unread: true } : msg
            )
          );
        }
      }
    },
    [clearCurrentProduct, clear, setSidebarOpen, setProductId]
  );

  const handleClose = useCallback(() => {
    setSidebarOpen(false);
  }, [setSidebarOpen]);

  // Memoize unread count
  const unreadCount = useMemo(
    () => messages.filter((m) => m.unread).length,
    [messages]
  );

  // تحسين renderMessageItem
  const renderMessageItem = useCallback(
    ({ item }: { item: SidebarMessage }) => {
      const presence = userPresenceMap.get(item.senderId);
      return (
        <MessageItem
          item={item}
          presence={presence}
          onPress={handleMessagePress}
          styles={responsiveStyles}
        />
      );
    },
    [userPresenceMap, handleMessagePress, responsiveStyles]
  );

  // Memoize list header - تحسين التبعيات
  const listHeader = useMemo(
    () => <Text style={responsiveStyles.listHeader}>{t.recent_messages}</Text>,
    [responsiveStyles.listHeader, t.recent_messages]
  );

  // تحسين getItemLayout مع itemHeight من responsiveStyles
  const getItemLayout = useCallback(
    (data: any, index: number) => ({
      length: responsiveStyles.itemHeight,
      offset: responsiveStyles.itemHeight * index,
      index,
    }),
    [responsiveStyles.itemHeight]
  );

  // تحسين keyExtractor
  const keyExtractor = useCallback((item: SidebarMessage) => item.id, []);

  // دالة لعرض محتوى القائمة حسب الحالة
  const renderListContent = useCallback(() => {
    if (isLoading) {
      return (
        <View style={responsiveStyles.loadingContainer}>
          <Text style={responsiveStyles.loadingText}>جاري التحميل...</Text>
        </View>
      );
    }

    if (error) {
      return (
        <View style={responsiveStyles.errorContainer}>
          <Text style={responsiveStyles.errorText}>{error}</Text>
          <TouchableOpacity
            style={responsiveStyles.retryButton}
            onPress={handleRetry}
          >
            <Text style={responsiveStyles.retryButtonText}>إعادة المحاولة</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (messages.length === 0) {
      return (
        <View style={responsiveStyles.emptyContainer}>
          <Text style={responsiveStyles.emptyText}>لا توجد رسائل</Text>
        </View>
      );
    }

    return (
      <FlatList
        style={{ flex: 1 }}
        data={messages}
        keyExtractor={keyExtractor}
        renderItem={renderMessageItem}
        ListHeaderComponent={listHeader}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        windowSize={10}
        initialNumToRender={8}
        getItemLayout={getItemLayout}
        updateCellsBatchingPeriod={50}
      />
    );
  }, [
    isLoading,
    error,
    messages,
    responsiveStyles,
    handleRetry,
    keyExtractor,
    renderMessageItem,
    listHeader,
    getItemLayout,
  ]);

  // If user is a guest, show login prompt
  if (isGuest) {
    return <IsSideGuest isGuest={isGuest} onClose={handleClose} />;
  }

  // Don't render anything if not open
  if (!issidebarOpen) {
    return null;
  }

  return (
    <>
      {/* Overlay */}
      <Overlay onPress={handleClose} styles={responsiveStyles} />

      {/* Animated Sidebar */}
      <Animated.View
        style={[
          responsiveStyles.sidebar,
          {
            left: slideAnim,
          },
        ]}
      >
        {/* Header */}
        <SidebarHeader
          t={t}
          unreadCount={unreadCount}
          onClose={handleClose}
          styles={responsiveStyles}
        />

        {/* Messages List */}
        {renderListContent()}
      </Animated.View>
    </>
  );
});

// Add display name for debugging
Sidebar.displayName = "Sidebar";

export default Sidebar;
