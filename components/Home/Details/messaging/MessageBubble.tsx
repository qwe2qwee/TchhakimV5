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
  const maxBubbleWidth = width * 0.8;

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

  // Fetch user data - Now always fetch, even for own messages
  useEffect(() => {
    if (!message.sender_id) return;

    let isMounted = true;

    const fetchUserData = async () => {
      try {
        const userData = await getUserWithImageUrl(message.sender_id);
        if (isMounted) setSenderData(userData);
      } catch (error) {
        console.error("Error loading user data:", error);
        if (isMounted) {
          setSenderData({
            fullName: isMyMessage
              ? language === "ar"
                ? "أنت"
                : language === "fr"
                ? "Toi"
                : "You"
              : language === "ar"
              ? "مستخدم غير معروف"
              : language === "fr"
              ? "Utilisateur inconnu"
              : "Unknown User",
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
  }, [message.sender_id, isMyMessage, language]);

  // Memoize display name to prevent recalculating
  const displayName = useMemo(() => {
    const lang = (language || "en").toLowerCase().trim();

    if (isMyMessage) {
      return lang === "ar" ? "أنت" : lang === "fr" ? "Toi" : "You";
    }

    if (senderData?.fullName) return senderData.fullName;
    if (message.sender_id) return message.sender_id;

    return lang === "ar"
      ? "مستخدم غير معروف"
      : lang === "fr"
      ? "Utilisateur inconnu"
      : "Unknown User";
  }, [senderData, message.sender_id, isMyMessage, language]);

  // Memoize long press handler
  const handleLongPress = useCallback(() => {
    if (isMyMessage) {
      setIsModalVisible(true);
    }
  }, [isMyMessage]);

  // Three dots menu component
  const ThreeDotsMenu = () => (
    <View
      className={`flex-col items-center justify-start mt-1  ${
        isMyMessage ? "" : ""
      }`}
    >
      <View
        className={`w-1 h-1 rounded-full bg-gray-400 my-0.5 ${
          isMyMessage ? "" : "bg-gray-50 w-0 h-0"
        } `}
      />
      <View
        className={`w-1 h-1 rounded-full bg-gray-400 my-0.5 ${
          isMyMessage ? "" : "bg-gray-50 w-0 h-0"
        }`}
      />
      <View
        className={`w-1 h-1 rounded-full bg-gray-400 my-0.5 ${
          isMyMessage ? "" : "bg-gray-50 w-0 h-0"
        }`}
      />
    </View>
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

      {/* Card Container */}
      <View className="bg-gray-50 rounded-xl p-4 mx-1">
        {/* Header */}
        <View
          className={`flex-row justify-between mb-3 ${
            isRTL ? "flex-row" : "flex-row-reverse"
          }`}
        >
          {/* Three dots menu */}
          {isMyMessage ? (
            <TouchableOpacity
              className="p-2 rounded-full"
              onPress={() => setIsModalVisible(true)}
              activeOpacity={0.7}
            >
              <ThreeDotsMenu />
            </TouchableOpacity>
          ) : (
            <ThreeDotsMenu />
          )}

          {/* Avatar + name + timestamp */}
          <View
            className={`flex-row items-start ${
              isRTL ? "flex-row-reverse" : "flex-row"
            }`}
          >
            <Avatar
              imageUrl={senderData?.profileImageUrl}
              name={displayName}
              size={32}
            />

            <View
              className={`${isRTL ? "mr-2" : "ml-2"} ${
                isRTL ? "items-end" : "items-start"
              }`}
            >
              <View className="flex-row items-center gap-x-2">
                <Text
                  className="text-sm font-semibold text-gray-800"
                  style={{
                    textAlign: isRTL ? "right" : "left",
                  }}
                >
                  {displayName}
                </Text>

                {/* Owner Badge */}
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

              <Text
                className="text-xs text-red-500 mt-0.5"
                style={{
                  textAlign: isRTL ? "right" : "left",
                }}
              >
                {formattedTime}
              </Text>
            </View>
          </View>
        </View>

        {/* Message bubble */}
        <View className={`w-full ${isRTL ? "items-end" : "items-start"}`}>
          <TouchableOpacity
            onLongPress={handleLongPress}
            activeOpacity={0.8}
            style={{ maxWidth: maxBubbleWidth }}
            delayLongPress={300}
          >
            <View
              className={`p-3 rounded-xl `}
              style={{
                alignSelf: isMyMessage ? "flex-end" : "flex-start",
              }}
            >
              <Text
                className={`text-base leading-5 ${"text-gray-800"}`}
                style={{
                  textAlign: isRTL ? "right" : "left",
                  writingDirection: isRTL ? "rtl" : "ltr",
                }}
              >
                {message.message}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default React.memo(MessageBubble);
