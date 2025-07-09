// components/ChatListItem.tsx
import { formatChatTime } from "@/utils/helper";
import React, { useCallback } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { RectButton } from "react-native-gesture-handler";
import Swipeable from "react-native-gesture-handler/Swipeable";
import Animated, { ZoomIn, ZoomOut } from "react-native-reanimated";

// نوع البيانات الخاصة بكل عنصر محادثة
export type ChatItem = {
  chat_id: string;
  other_full_name?: string;
  other_profile_image?: string;
  last_message?: string;
  last_message_time?: string;
  unread_count: number;
};

// نوع الخصائص التي يستقبلها المكون
type ChatListItemProps = {
  item: ChatItem;
  onPress: (item: ChatItem) => void;
  onDelete: (chatId: string) => void;
  deleteText: string;
  onSwipeableRef: (chatId: string, ref: Swipeable | null) => void;
  onSwipeableWillOpen: (chatId: string) => void;
};

const ChatListItem = React.memo(
  ({
    item,
    onPress,
    onDelete,
    deleteText,
    onSwipeableRef,
    onSwipeableWillOpen,
  }: ChatListItemProps) => {
    const renderRightActions = useCallback(
      () => (
        <RectButton
          style={styles.deleteButton}
          onPress={() => onDelete(item.chat_id)}
        >
          <Text style={styles.deleteButtonText}>{deleteText}</Text>
        </RectButton>
      ),
      [item.chat_id, onDelete, deleteText]
    );

    const handleSwipeableRef = useCallback(
      (ref: Swipeable | null) => {
        onSwipeableRef(item.chat_id, ref);
      },
      [item.chat_id, onSwipeableRef]
    );

    const handleSwipeableWillOpen = useCallback(() => {
      onSwipeableWillOpen(item.chat_id);
    }, [item.chat_id, onSwipeableWillOpen]);

    const handlePress = useCallback(() => {
      onPress(item);
    }, [item, onPress]);

    return (
      <Swipeable
        ref={handleSwipeableRef}
        friction={2}
        rightThreshold={40}
        renderRightActions={renderRightActions}
        onSwipeableWillOpen={handleSwipeableWillOpen}
      >
        <TouchableOpacity
          onPress={handlePress}
          className="flex-row items-center p-4 border-b border-gray-100 bg-white"
          activeOpacity={0.7}
        >
          {item.other_profile_image ? (
            <View className="w-12 h-12 rounded-full overflow-hidden mr-3">
              <Image
                source={{ uri: item.other_profile_image }}
                style={{ width: "100%", height: "100%" }}
                resizeMode="cover"
                defaultSource={require("@/assets/icons/lprofile.png")}
                fadeDuration={0}
                progressiveRenderingEnabled={true}
              />
            </View>
          ) : (
            <View className="w-12 h-12 rounded-full bg-gray-300 justify-center items-center mr-3">
              <Text className="text-lg font-bold text-gray-600">
                {item.other_full_name?.charAt(0)?.toUpperCase() || "?"}
              </Text>
            </View>
          )}
          <View className="flex-1">
            <Text
              className="font-semibold text-base text-gray-900"
              numberOfLines={1}
            >
              {item.other_full_name || "Unknown User"}
            </Text>
            <Text
              className="text-sm mt-1 text-gray-500"
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {item.last_message || "No messages yet"}
            </Text>
          </View>
          <View className="items-end">
            <Text className="text-xs text-gray-400 mb-1">
              {formatChatTime(item.last_message_time)}
            </Text>
            {item.unread_count > 0 && (
              <Animated.View
                className="bg-red-500 rounded-full min-w-6 h-6 justify-center items-center px-1"
                entering={ZoomIn.duration(200)}
                exiting={ZoomOut.duration(200)}
              >
                <Text className="text-white text-xs font-medium">
                  {item.unread_count > 99 ? "99+" : item.unread_count}
                </Text>
              </Animated.View>
            )}
          </View>
        </TouchableOpacity>
      </Swipeable>
    );
  }
);

ChatListItem.displayName = "ChatListItem";

const styles = StyleSheet.create({
  deleteButton: {
    backgroundColor: "red",
    justifyContent: "center",
    alignItems: "center",
    width: 80,
    height: "100%",
  },
  deleteButtonText: {
    color: "white",
    fontWeight: "bold",
  },
});

export default ChatListItem;
