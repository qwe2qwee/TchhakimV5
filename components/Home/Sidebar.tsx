import { formatRelativeTime } from "@/constants";
import { translationSidebar } from "@/constants/langs/HomeLang";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/useAuthStore";
import { useProductDetailsNStore } from "@/stores/usePradcutN";
import { useProductDetailsStore } from "@/stores/useProductDetails";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Animated,
  Image,
  ScrollView,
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

export default function Sidebar() {
  const lang = useAuthStore((state) => state.lang);

  const t = translationSidebar[lang];

  // Get the actual sidebar state from store (this is what controls the sidebar)
  const issidebarOpen = useAuthStore((state) => state.sidebarOpen);
  const setSidebarOpen = useAuthStore((state) => state.setSidebarOpen);
  const { setProductId, clear } = useProductDetailsNStore();
  const { clearCurrentProduct } = useProductDetailsStore();

  // Animation value for sliding
  const slideAnim = React.useRef(new Animated.Value(-320)).current;
  const user = useAuthStore((state) => state.user);
  const isGuest = !user || user.isGuest;

  // Store fetched messages
  const [messages, setMessages] = useState<SidebarMessage[]>([]);
  // Fetch unread messages for current user
  useEffect(() => {
    if (!user?.id) return;

    const fetchUnreadMessages = async () => {
      try {
        const { data, error } = await supabase
          .from("unread_all_messages")
          .select("*")
          .eq("owner_id", user.id)
          .neq("sender_id", user.id)
          .order("created_at", { ascending: false });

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
        console.error("Fetch failed:", err);
      }
    };

    fetchUnreadMessages();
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
        toValue: -320,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  }, [issidebarOpen, slideAnim]);

  const handleMessagePress = (
    messageId: string,
    relatedId: string,
    type: "product" | "chat"
  ) => {
    clearCurrentProduct();
    clear();
    setSidebarOpen(false);

    // حدّث حالة الرسالة في الواجهة فقط (غير البيانات في state)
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

  const unreadCount = messages.filter((m) => m.unread).length;

  // If user is a guest, show login prompt instead of messages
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
          width: 320,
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
        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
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

          {messages.map((m) => (
            <TouchableOpacity
              key={m.productId}
              onPress={() =>
                handleMessagePress(m.id, m.productId, m.sourceType)
              }
              style={{
                flexDirection: "row",
                padding: 16,
                backgroundColor: m.unread ? "#fff5f3" : "transparent",
                borderLeftWidth: m.unread ? 4 : 0,
                borderLeftColor: "#FF6E4E",
              }}
            >
              <View style={{ marginRight: 12 }}>
                <Image
                  source={{ uri: m.senderPhoto }}
                  style={{ width: 48, height: 48, borderRadius: 24 }}
                />
                {m.unread && (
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
                    style={{ fontWeight: m.unread ? "600" : "500", flex: 1 }}
                  >
                    {m.senderName}
                  </Text>
                  <Text style={{ color: "#707070", fontSize: 12 }}>
                    {m.time}
                  </Text>
                </View>
                <Text
                  numberOfLines={2}
                  style={{ color: m.unread ? "#010035" : "#707070" }}
                >
                  {m.message}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </Animated.View>
    </>
  );
}
