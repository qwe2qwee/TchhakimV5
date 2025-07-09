import {
  getUserWithImageUrl,
  UserImageInfo,
} from "@/lib/supabaseMssagesUserInfo";
import { MessageBubbleProps } from "@/types/product";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import ReusableModalDP from "../ReusableModalDP";
import Avatar from "./Avatar";

const formatMessageTime = (dateString: string, language: string) => {
  const date = new Date(dateString);
  const now = Date.now();
  const diffInMinutes = Math.floor((now - date.getTime()) / (1000 * 60));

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

const MessageBubble = ({
  message,
  isMyMessage,
  onEdit,
  onDelete,
  language,
  currentUserId,
  productOwnerId,
}: MessageBubbleProps) => {
  const isRTL = language === "ar";
  const [senderData, setSenderData] = useState<UserImageInfo | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const { width } = useWindowDimensions();
  const maxBubbleWidth = width * 0.5;

  // Memoize formatted time to prevent recalculating on every render
  const formattedTime = useMemo(
    () => formatMessageTime(message.created_at, language),
    [message.created_at, language]
  );

  // Memoize actions to prevent recreation on every render
  const actions = useMemo(
    () => [
      {
        key: "Delete",
        onPress: async () => {
          setIsModalVisible(false);
          await Promise.resolve(onDelete());
        },
        label: {
          ar: "حذف",
          en: "Delete",
          fr: "Supprimer",
        },
        variant: "danger" as const,
      },
    ],
    [onDelete]
  );

  // Fetch user data only when necessary
  useEffect(() => {
    if (isMyMessage || !message.sender_id) return;

    let isMounted = true;

    const fetchUserData = async () => {
      try {
        const userData = await getUserWithImageUrl(message.sender_id);
        if (isMounted) setSenderData(userData);
      } catch (error) {
        console.error("Error loading user data:", error);
        if (isMounted) {
          setSenderData({
            fullName: "Unknown User",
            imageFilename: "",
            phone: "",
          });
        }
      }
    };

    fetchUserData();

    return () => {
      isMounted = false;
    };
  }, [message.sender_id, isMyMessage]);

  // Memoize display name to prevent recalculating
  const displayName = useMemo(
    () => senderData?.fullName || message.sender_id || "Unknown",
    [senderData, message.sender_id]
  );

  // Memoize long press handler
  const handleLongPress = useCallback(() => {
    if (isMyMessage) {
      setIsModalVisible(true);
    }
  }, [isMyMessage]);

  // Memoize bubble styles
  const bubbleStyles = useMemo(
    () => ({
      container: `p-3 rounded-2xl min-w-[120px] ${
        isMyMessage ? "bg-[#FF6E4E] rounded-br-md" : "bg-gray-100 rounded-bl-md"
      }`,
      messageText: `text-base leading-5 ${
        isMyMessage ? "text-white" : "text-gray-800"
      }`,
      timeText: `text-xs mt-2 ${
        isMyMessage ? "text-white/70" : "text-gray-500"
      }`,
    }),
    [isMyMessage]
  );

  return (
    <View className="mb-3 w-full px-2">
      <ReusableModalDP
        isVisible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        actions={actions}
        currentUserId={currentUserId}
        productOwnerId={productOwnerId}
        messageOwnerId={message.sender_id}
        title={{
          ar: "خيارات الرسالة",
          en: "Message Options",
          fr: "Options de message",
        }}
      />

      <View
        className={`flex-row items-end ${
          isMyMessage ? "justify-end" : "justify-start"
        }`}
      >
        {!isMyMessage && (
          <View className="mr-2 mb-1">
            <Avatar
              imageUrl={senderData?.profileImageUrl}
              name={displayName}
              size={32}
            />
          </View>
        )}

        <TouchableOpacity
          onLongPress={handleLongPress}
          activeOpacity={0.8}
          style={{ maxWidth: maxBubbleWidth }}
          delayLongPress={300}
        >
          <View
            className={bubbleStyles.container}
            style={{
              alignSelf: isMyMessage ? "flex-end" : "flex-start",
            }}
          >
            {!isMyMessage && (
              <View className="flex-row items-center mb-1 gap-x-1">
                <Text
                  className="text-xs text-gray-600 font-medium"
                  numberOfLines={1}
                >
                  {displayName}
                </Text>

                {/* ✅ Badge "صاحب المنتج" */}
                {message.sender_id === productOwnerId && (
                  <Text className="text-[10px] text-orange-500 font-bold bg-orange-100 px-2 py-0.5 rounded-full">
                    {language === "ar"
                      ? "صاحب المنتج"
                      : language === "fr"
                      ? "Propriétaire"
                      : "Owner"}
                  </Text>
                )}
              </View>
            )}

            <Text
              className={bubbleStyles.messageText}
              style={{
                textAlign: isRTL ? "right" : "left",
                writingDirection: isRTL ? "rtl" : "ltr",
              }}
            >
              {message.message}
            </Text>

            <Text
              className={bubbleStyles.timeText}
              style={{
                textAlign: isRTL ? "left" : "right",
              }}
            >
              {formattedTime}
            </Text>
          </View>
        </TouchableOpacity>

        {isMyMessage && <View style={{ width: 34 }} className="ml-2" />}
      </View>
    </View>
  );
};

export default React.memo(MessageBubble);
