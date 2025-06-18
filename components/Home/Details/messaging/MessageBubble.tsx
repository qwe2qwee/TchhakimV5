// Updated MessageBubble.tsx - Dynamic width with 50% distribution
import {
  getUserWithImageUrl,
  UserImageInfo,
} from "@/lib/supabaseMssagesUserInfo";
import { Message } from "@/types/product";
import React, { useEffect, useState } from "react";
import { Alert, Dimensions, Text, TouchableOpacity, View } from "react-native";
import Avatar from "./Avatar";

interface MessageBubbleProps {
  message: Message;
  isMyMessage: boolean;
  onEdit: () => void;
  onDelete: () => void;
  language: string;
}

const formatMessageTime = (dateString: string, language: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInMinutes = Math.floor(
    (now.getTime() - date.getTime()) / (1000 * 60)
  );

  if (diffInMinutes < 1) {
    return language === "ar" ? "الآن" : "now";
  } else if (diffInMinutes < 60) {
    return language === "ar" ? `${diffInMinutes} د` : `${diffInMinutes}m`;
  } else if (diffInMinutes < 1440) {
    const hours = Math.floor(diffInMinutes / 60);
    return language === "ar" ? `${hours} س` : `${hours}h`;
  } else {
    return date.toLocaleDateString(language === "ar" ? "ar-SA" : "en-US", {
      month: "short",
      day: "numeric",
    });
  }
};

export default function MessageBubble({
  message,
  isMyMessage,
  onEdit,
  onDelete,
  language,
}: MessageBubbleProps) {
  const isRTL = language === "ar";
  const [senderData, setSenderData] = useState<UserImageInfo | null>(null);
  const [isLoadingUser, setIsLoadingUser] = useState(false);
  const screenWidth = Dimensions.get("window").width;
  const maxBubbleWidth = screenWidth * 0.5; // 50% of screen width

  useEffect(() => {
    // Only fetch if it's not my message and we have a sender_id
    if (!isMyMessage && message.sender_id) {
      setIsLoadingUser(true);

      getUserWithImageUrl(message.sender_id)
        .then((userData) => {
          setSenderData(userData);

          // Debug: Log the results
          if (userData) {
            console.log(`Loaded user: ${userData.fullName}`);
            console.log(`Image filename: ${userData.imageFilename}`);
            console.log(
              `Image URL: ${userData.profileImageUrl ? "Generated" : "None"}`
            );
          }
        })
        .catch((error) => {
          console.error("Error loading user data:", error);
          // Set fallback data
          setSenderData({
            fullName: "Unknown User",
            imageFilename: "",
            phone: "",
          });
        })
        .finally(() => {
          setIsLoadingUser(false);
        });
    }
  }, [message.sender_id, isMyMessage]);

  const displayName = senderData?.fullName || message.sender_id || "Unknown";

  return (
    <View className="mb-3 w-full px-2">
      <View
        className={`flex-row items-end ${
          isMyMessage ? "justify-end" : "justify-start"
        }`}
      >
        {/* Profile Image for received messages */}
        {!isMyMessage && (
          <View className="mr-2 mb-1">
            <Avatar
              imageUrl={senderData?.profileImageUrl || ""}
              name={displayName}
              size={32}
              showLoadingIndicator={isLoadingUser}
            />
          </View>
        )}

        <TouchableOpacity
          onLongPress={() => {
            if (isMyMessage) {
              Alert.alert(
                language === "ar" ? "خيارات الرسالة" : "Message Options",
                "",
                [
                  {
                    text: language === "ar" ? "تعديل" : "Edit",
                    onPress: onEdit,
                  },
                  {
                    text: language === "ar" ? "حذف" : "Delete",
                    style: "destructive",
                    onPress: onDelete,
                  },
                  {
                    text: language === "ar" ? "إلغاء" : "Cancel",
                    style: "cancel",
                  },
                ]
              );
            }
          }}
          activeOpacity={0.8}
          style={{ maxWidth: maxBubbleWidth }}
        >
          <View
            className={`p-3 rounded-2xl min-w-[120px] ${
              isMyMessage
                ? "bg-[#FF6E4E] rounded-br-md"
                : "bg-gray-100 rounded-bl-md"
            }`}
            style={{
              alignSelf: isMyMessage ? "flex-end" : "flex-start",
            }}
          >
            {/* Sender name for received messages */}
            {!isMyMessage && (
              <Text className="text-xs text-gray-600 mb-1 font-medium">
                {isLoadingUser ? "Loading..." : displayName}
              </Text>
            )}

            <Text
              className={`text-base leading-5 ${
                isMyMessage ? "text-white" : "text-gray-800"
              }`}
              style={{
                textAlign: isRTL ? "right" : "left",
                writingDirection: isRTL ? "rtl" : "ltr",
              }}
            >
              {message.message}
            </Text>

            {/* Timestamp */}
            <Text
              className={`text-xs mt-2 ${
                isMyMessage ? "text-white/70" : "text-gray-500"
              }`}
              style={{
                textAlign: isRTL ? "left" : "right",
              }}
            >
              {formatMessageTime(message.created_at, language)}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Spacer for my messages to push avatar space */}
        {isMyMessage && <View style={{ width: 34 }} className="ml-2" />}
      </View>
    </View>
  );
}
