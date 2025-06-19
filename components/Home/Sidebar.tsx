import { formatRelativeTime } from "@/constants";
import { translationSidebar } from "@/constants/langs/HomeLang";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/useAuthStore";
import { useProductDetailsNStore } from "@/stores/usePradcutN";
import { useProductDetailsStore } from "@/stores/useProductDetails";
import { router } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  Animated,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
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
}

// Constants for sidebar width
const SIDEBAR_WIDTH = 320;

export default function Sidebar() {
  const lang = useAuthStore((state) => state.lang);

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
  // Fetch unread messages for current user
  useEffect(() => {
    if (!user?.id) return;

    const abortController = new AbortController();

    const fetchUnreadMessages = async () => {
      try {
        const { data, error } = await supabase
          .from("unread_all_messages")
          .select("*")
          .eq("owner_id", user.id)
          .neq("sender_id", user.id)
          .order("created_at", { ascending: false });

        if (abortController.signal.aborted) return;

        if (error) {
          console.error("Error fetching unread messages:", error);
          return;
        }

        // نعرض رسالة واحدة فقط لكل منتج أو شات
        const mapBySourceAndId = new Map<string, SidebarMessage>();
        data.forEach((msg) => {
          const key = `${msg.source_type}_${msg.related_id}`;
          if (!mapBySourceAndId.has(key)) {
            mapBySourceAndId.set(key, {
              id: msg.message_id,
              productId: msg.related_id,
              message: msg.content,
              time: formatRelativeTime(msg.created_at),
              unread: true,
              senderName: msg.full_name || "مستخدم",
              senderPhoto: msg.profile_image || "https://default-image.url",
              sourceType: msg.source_type,
            });
          }
        });

        setMessages(Array.from(mapBySourceAndId.values()));
      } catch (err) {
        if (!abortController.signal.aborted) {
          console.error("Fetch failed:", err);
        }
      }
    };

    fetchUnreadMessages();

    return () => abortController.abort();
  }, [user?.id]);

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
      router.push(`/screens/ChatScreen?id=${relatedId}`);
    }
  };

  const handleClose = () => {
    setSidebarOpen(false); // Use store setter
  };

  const unreadCount = useMemo(
    () => messages.filter((m) => m.unread).length,
    [messages]
  );

  // If user is a guest, show login prompt instead of messages
  if (isGuest) {
    return <IsSideGuest isGuest={isGuest} onClose={handleClose} />;
  }

  // Don't render anything if not open
  if (!issidebarOpen) {
    return null;
  }

  const renderMessageItem = ({ item }: { item: SidebarMessage }) => (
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
      <View style={{ marginRight: 12 }}>
        <Image
          source={{ uri: item.senderPhoto }}
          style={{ width: 48, height: 48, borderRadius: 24 }}
        />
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
      </View>
      <View style={{ flex: 1 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
          }}
        >
          <Text
            numberOfLines={1}
            style={{ fontWeight: item.unread ? "600" : "500", flex: 1 }}
          >
            {item.senderName}
          </Text>
          <Text style={{ color: "#707070", fontSize: 12 }}>{item.time}</Text>
        </View>
        <Text
          numberOfLines={2}
          style={{ color: item.unread ? "#010035" : "#707070" }}
        >
          {item.message}
        </Text>
      </View>
    </TouchableOpacity>
  );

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
