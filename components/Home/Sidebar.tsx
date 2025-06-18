import { formatRelativeTime } from "@/constants";
import { translationSidebar } from "@/constants/langs/HomeLang";
import { supabase } from "@/lib/supabase";
import { MessageService } from "@/lib/supabaseMessages";
import { useAuthStore } from "@/stores/useAuthStore";
import { SidebarProps } from "@/types/home";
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

export default function Sidebar({ open, onClose, isGuest }: SidebarProps) {
  const lang = useAuthStore((state) => state.lang);
  const t = translationSidebar[lang];

  // Get the actual sidebar state from store (this is what controls the sidebar)
  const issidebarOpen = useAuthStore((state) => state.sidebarOpen);
  const setSidebarOpen = useAuthStore((state) => state.setSidebarOpen);

  // Animation value for sliding
  const slideAnim = React.useRef(new Animated.Value(-320)).current;

  const [messages, setMessages] = useState<any[]>([]); // You can type this better later

  const user = useAuthStore((state) => state.user);

  // Fetch unread messages for current user
  useEffect(() => {
    if (!user?.id) return;

    const fetchUnreadMessages = async () => {
      try {
        const { data, error } = await supabase
          .from("product_thread_messages")
          .select(
            `
    message_id,
    message,
    is_read,
    created_at,
    sender_id,
    product_message_threads (
      product_id
    ),
users:sender_id (
  full_name,
  profile_image
)

  `
          )
          .eq("is_read", false)
          .neq("sender_id", user.id) // Exclude messages sent by the current user
          .order("created_at", { ascending: false });

        if (error) {
          console.error("Error fetching unread messages:", error);
          return;
        }

        // Format messages for the sidebar
        const formatted = data.map(
          (msg: {
            message_id: string;
            message: string;
            created_at: string;
            users:
              | { full_name?: string; profile_image?: string }[]
              | { full_name?: string; profile_image?: string }
              | null;
          }) => {
            let userObj:
              | { full_name?: string; profile_image?: string }
              | undefined;
            if (Array.isArray(msg.users)) {
              userObj = msg.users[0];
            } else if (msg.users && typeof msg.users === "object") {
              userObj = msg.users;
            }
            return {
              id: msg.message_id,
              message: msg.message,
              time: formatRelativeTime(msg.created_at),
              unread: true,
              senderName: userObj?.full_name || "مستخدم",
              senderPhoto:
                userObj?.profile_image || "https://default-image.url",
            };
          }
        );

        setMessages(formatted);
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

  // // Dummy messages data (only shown for logged-in users)
  // const messages = [
  //   {
  //     id: 1,
  //     senderName: "Sarah Johnson",
  //     senderPhoto:
  //       "https://images.unsplash.com/photo-1494790108755-2616b332c633?w=150&h=150&fit=crop&crop=face",
  //     message:
  //       "Hey! I just finished reading your latest story and I absolutely loved it. The character development was amazing...",
  //     time: "2 min ago",
  //     unread: true,
  //   },
  //   {
  //     id: 2,
  //     senderName: "حسين رمضان",
  //     senderPhoto:
  //       "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
  //     message: "شكرا على المنتج مرا عجبني  متى نقدر نتقابل",
  //     time: "15 min ago",
  //     unread: true,
  //   },
  //   {
  //     id: 3,
  //     senderName: "Emma Wilson",
  //     senderPhoto:
  //       "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face",
  //     message:
  //       "Would you like to collaborate on a new fantasy series? I have some ideas that might interest you...",
  //     time: "1 hour ago",
  //     unread: false,
  //   },
  //   {
  //     id: 4,
  //     senderName: "David Rodriguez",
  //     senderPhoto:
  //       "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face",
  //     message:
  //       "Your writing style reminds me of my favorite author. Have you considered publishing professionally?",
  //     time: "3 hours ago",
  //     unread: false,
  //   },
  //   {
  //     id: 5,
  //     senderName: "Lisa Parker",
  //     senderPhoto:
  //       "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face",
  //     message:
  //       "I noticed you're working on a mystery novel. I'd love to beta read it if you need feedback...",
  //     time: "1 day ago",
  //     unread: false,
  //   },
  // ];

  const handleMessagePress = async (messageId: string) => {
    const success = await MessageService.markMessagesAsRead(messageId);

    if (success) {
      // Optionally remove from sidebar or update its `unread` status locally
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId ? { ...msg, unread: false } : msg
        )
      );
    }

    // Navigate to chats page
    router.push(`/(tabs)/Chats`);
    setSidebarOpen(false);
  };

  const handleClose = () => {
    setSidebarOpen(false); // Use store setter
  };

  const unreadCount = messages.filter((msg) => msg.unread).length;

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
                padding: 10,
                borderRadius: 80,
                backgroundColor: "rgba(255, 255, 255, 0.2)",
              }}
            >
              <Text
                style={{ color: "#ffffff", fontSize: 16, fontWeight: "600" }}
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

          {messages.map((message) => (
            <TouchableOpacity
              key={message.id}
              onPress={() => handleMessagePress(message.id)}
              style={{
                flexDirection: "row",
                paddingHorizontal: 20,
                paddingVertical: 12,
                backgroundColor: message.unread ? "#fff5f3" : "transparent",
                borderLeftWidth: message.unread ? 4 : 0,
                borderLeftColor: "#FF6E4E",
              }}
              activeOpacity={0.7}
            >
              {/* Profile Photo */}
              <View style={{ marginRight: 12 }}>
                <Image
                  source={{ uri: message.senderPhoto }}
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 24,
                    backgroundColor: "#e5e7eb",
                  }}
                />
                {message.unread && (
                  <View
                    style={{
                      position: "absolute",
                      top: -2,
                      right: -2,
                      width: 16,
                      height: 16,
                      borderRadius: 8,
                      backgroundColor: "#FF6E4E",
                      borderWidth: 2,
                      borderColor: "#FFFFFF",
                    }}
                  />
                )}
              </View>

              {/* Message Content */}
              <View style={{ flex: 1 }}>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 4,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: message.unread ? "600" : "500",
                      color: "#010035",
                      flex: 1,
                    }}
                    numberOfLines={1}
                  >
                    {message.senderName}
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: "#707070",
                      fontWeight: "400",
                    }}
                  >
                    {message.time}
                  </Text>
                </View>
                <Text
                  style={{
                    fontSize: 14,
                    color: message.unread ? "#010035" : "#707070",
                    lineHeight: 20,
                  }}
                  numberOfLines={2}
                >
                  {message.message}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </Animated.View>
    </>
  );
}
