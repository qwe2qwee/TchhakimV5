import { formatRelativeTime } from "@/constants";
import { translationSidebar } from "@/constants/langs/HomeLang";
import { useAuthData } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import { getUserPresence } from "@/lib/supabaseAPIS/Auth";
import { useAuthStore } from "@/stores/useAuthStore";
import { useProductDetailsNStore } from "@/stores/usePradcutN";
import { useProductDetailsStore } from "@/stores/useProductDetails";
import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { Animated, FlatList, Text, TouchableOpacity, View } from "react-native";
import IsSideGuest from "./IsSideGuest";

// Shape of messages used in the sidebar
interface SidebarMessage {
  id: string;
  productId: string; // could be product_id or chat_id
  message: string;
  time: string;
  unread: boolean;
  senderName: string;
  senderPhoto: string;
  sourceType: "product" | "chat";
  senderId: string; // إضافة معرف المرسل
}

// إضافة interface لحالة المستخدم
interface UserPresence {
  userId: string;
  isOnline: boolean;
  lastSeen: string | null;
}

// Constants for sidebar width
const SIDEBAR_WIDTH = 320;

export default function Sidebar() {
  const { lang } = useAuthData();

  const t = translationSidebar[lang];

  // Get the actual sidebar state from store (this is what controls the sidebar)
  const issidebarOpen = useAuthStore((state) => state.sidebarOpen);
  const setSidebarOpen = useAuthStore((state) => state.setSidebarOpen);
  const { setProductId, clear } = useProductDetailsNStore();
  const { clearCurrentProduct } = useProductDetailsStore();

  // Animation value for sliding
  const slideAnim = React.useRef(new Animated.Value(-SIDEBAR_WIDTH)).current;
  const user = useAuthStore((state) => state.user);
  const isGuest = !user || user.isGuest;

  // Store fetched messages
  const [messages, setMessages] = useState<SidebarMessage[]>([]);

  // إضافة state لحالة المستخدمين
  const [userPresenceMap, setUserPresenceMap] = useState<
    Map<string, UserPresence>
  >(new Map());

  // دالة لجلب حالة المستخدمين
  const fetchUsersPresence = async (userIds: string[]) => {
    const presencePromises = userIds.map(async (userId) => {
      const { data, error } = await getUserPresence(userId, lang);

      return {
        userId,
        isOnline: !error ? data?.isOnline : false,
        lastSeen: !error ? data?.lastSeen : null,
      };
    });

    const presenceResults = await Promise.all(presencePromises);
    const newPresenceMap = new Map<string, UserPresence>();

    presenceResults.forEach((presence) => {
      newPresenceMap.set(presence.userId, {
        ...presence,
        isOnline: !!presence.isOnline, // تأكد أنها boolean
        lastSeen: presence.lastSeen ?? null, // 🔥 هنا الحل
      });
    });

    setUserPresenceMap(newPresenceMap);
  };

  const fetchSidebarMessages = async () => {
    if (!user?.id) return;

    const { data, error } = await supabase
      .from("uunread_sidebar_messages")
      .select("*")
      .order("time", { ascending: false });

    if (error) {
      console.error("Failed to fetch sidebar messages:", error);
      return;
    }

    const allMsgs: SidebarMessage[] = [];
    const senderIds: string[] = [];

    console.log(data);

    for (const msg of data || []) {
      const senderMessage: SidebarMessage = {
        id: msg.id,
        productId: msg.source_id,
        message: msg.message,
        time: formatRelativeTime(msg.time),
        unread: !msg.is_read,
        senderName: msg.sender_name ?? "مستخدم",
        senderPhoto: msg.sender_image ?? "https://default-image.url",
        sourceType: msg.is_product ? "product" : "chat",
        senderId: msg.sender_id, // تأكد من وجود هذا الحقل في قاعدة البيانات
      };

      allMsgs.push(senderMessage);

      // جمع معرفات المرسلين
      if (msg.sender_id && !senderIds.includes(msg.sender_id)) {
        senderIds.push(msg.sender_id);
      }
    }

    setMessages(allMsgs);

    // جلب حالة المستخدمين
    if (senderIds.length > 0) {
      await fetchUsersPresence(senderIds);
    }
  };

  useEffect(() => {
    if (!user?.id) return;

    if (issidebarOpen) {
      fetchSidebarMessages();
    }
  }, [user?.id, issidebarOpen]);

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
        toValue: -SIDEBAR_WIDTH,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  }, [issidebarOpen, slideAnim]);

  const handleMessagePress = async (
    messageId: string,
    relatedId: string,
    type: "product" | "chat"
  ) => {
    clearCurrentProduct();
    clear();
    setSidebarOpen(false);

    // Update database read status
    try {
      if (type === "product") {
        await supabase
          .from("product_thread_messages")
          .update({ unread: false })
          .eq("message_id", messageId);
      } else {
        await supabase
          .from("messages")
          .update({ unread: false })
          .eq("id", messageId);
      }
    } catch (error) {
      console.error("Failed to update message status:", error);
    }

    // Update UI state
    setMessages((prevMessages) =>
      prevMessages.map((msg) =>
        msg.id === messageId ? { ...msg, unread: false } : msg
      )
    );

    if (type === "product") {
      setProductId(relatedId);
      router.push(`/screens/ProductDetailsPageN`);
    } else {
      router.push({
        pathname: "/screens/ChatRoom/[chatId]",
        params: { chatId: relatedId },
      });
    }
  };

  const handleClose = () => {
    setSidebarOpen(false); // Use store setter
  };

  const unreadCount = useMemo(
    () => messages.filter((m) => m.unread).length,
    [messages]
  );

  // دالة لعرض حالة الاتصال
  const renderOnlineIndicator = (senderId: string) => {
    const presence = userPresenceMap.get(senderId);

    if (!presence) return null;

    return (
      <View
        style={{
          position: "absolute",
          bottom: 2,
          right: 2,
          width: 12,
          height: 12,
          borderRadius: 6,
          backgroundColor: presence.isOnline ? "#4CAF50" : "#9E9E9E",
          borderWidth: 2,
          borderColor: "#FFFFFF",
        }}
      />
    );
  };

  // If user is a guest, show login prompt instead of messages
  if (isGuest) {
    return <IsSideGuest isGuest={isGuest} onClose={handleClose} />;
  }

  // Don't render anything if not open
  if (!issidebarOpen) {
    return null;
  }

  const renderMessageItem = ({ item }: { item: SidebarMessage }) => {
    const presence = userPresenceMap.get(item.senderId);

    return (
      <TouchableOpacity
        onPress={() =>
          handleMessagePress(item.id, item.productId, item.sourceType)
        }
        style={{
          flexDirection: "row",
          padding: 16,
          backgroundColor: item.unread ? "#fff5f3" : "transparent",
          borderLeftWidth: item.unread ? 4 : 0,
          borderLeftColor: "#FF6E4E",
        }}
      >
        <View style={{ marginRight: 12, position: "relative" }}>
          <Image
            style={{ width: 48, height: 48, borderRadius: 24 }}
            source={item.senderPhoto}
            cachePolicy="memory-disk"
          />

          {/* مؤشر الرسائل غير المقروءة */}
          {item.unread && (
            <View
              style={{
                position: "absolute",
                top: -2,
                right: -2,
                width: 12,
                height: 12,
                borderRadius: 6,
                backgroundColor: "#FF6E4E",
              }}
            />
          )}

          {/* مؤشر حالة الاتصال */}
          {renderOnlineIndicator(item.senderId)}
        </View>

        <View style={{ flex: 1 }}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <View
              style={{ flexDirection: "row", alignItems: "center", flex: 1 }}
            >
              <Text
                numberOfLines={1}
                style={{
                  fontWeight: item.unread ? "600" : "500",
                  flex: 1,
                  marginRight: 4,
                }}
              >
                {item.senderName}
              </Text>
            </View>

            <Text style={{ color: "#707070", fontSize: 12 }}>{item.time}</Text>
          </View>

          <Text
            numberOfLines={2}
            style={{ color: item.unread ? "#010035" : "#707070" }}
          >
            {item.message}
          </Text>

          {/* عرض آخر ظهور إذا كان المستخدم غير متصل */}
          {presence && !presence.isOnline && presence.lastSeen && (
            <Text
              style={{
                color: "#9E9E9E",
                fontSize: 10,
                marginTop: 2,
              }}
            >
              آخر ظهور: {formatRelativeTime(presence.lastSeen)}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <>
      {/* Overlay */}
      <TouchableOpacity
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0, 0, 0, 0.5)",
          zIndex: 9901,
        }}
        onPress={handleClose}
        activeOpacity={1}
      />

      {/* Animated Sidebar */}
      <Animated.View
        style={{
          position: "absolute",
          left: slideAnim,
          top: 0,
          bottom: 0,
          width: SIDEBAR_WIDTH,
          backgroundColor: "#FFFFFF",
          elevation: 12,
          shadowColor: "#000",
          shadowOffset: { width: 2, height: 0 },
          shadowOpacity: 0.25,
          shadowRadius: 8,
          paddingBottom: 95,
          zIndex: 90000,
        }}
      >
        {/* Header */}
        <View
          style={{
            backgroundColor: "#FF6E4E",
            paddingTop: 50,
            paddingBottom: 20,
            paddingHorizontal: 20,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 8,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text
                style={{
                  fontSize: 22,
                  fontWeight: "700",
                  color: "#ffffff",
                  marginRight: 8,
                }}
              >
                {t.messages}
              </Text>
              {unreadCount > 0 && (
                <View
                  style={{
                    backgroundColor: "#FF6E4E",
                    borderRadius: 12,
                    paddingHorizontal: 8,
                    paddingVertical: 2,
                    minWidth: 24,
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      color: "#FFFFFF",
                      fontSize: 12,
                      fontWeight: "600",
                    }}
                  >
                    {unreadCount}
                  </Text>
                </View>
              )}
            </View>
            <TouchableOpacity
              onPress={handleClose}
              style={{
                paddingHorizontal: "4%",
                paddingVertical: "2.5%",
                borderRadius: 80,
                backgroundColor: "rgba(255, 255, 255, 0.2)",
              }}
            >
              <Text
                style={{ color: "#ffffff", fontSize: 14, fontWeight: "600" }}
              >
                ✕
              </Text>
            </TouchableOpacity>
          </View>
          <Text
            style={{
              fontSize: 14,
              color: "rgba(255, 255, 255, 0.8)",
              fontWeight: "400",
            }}
          >
            {t.stay_connected}
          </Text>
        </View>

        {/* Messages List */}
        <FlatList
          style={{ flex: 1 }}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessageItem}
          ListHeaderComponent={
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: "#010035",
                paddingHorizontal: 20,
                paddingTop: 16,
                paddingBottom: 8,
              }}
            >
              {t.recent_messages}
            </Text>
          }
          showsVerticalScrollIndicator={false}
        />
      </Animated.View>
    </>
  );
}
