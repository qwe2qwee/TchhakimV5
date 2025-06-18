import { Thread } from "@/types/product";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Alert, FlatList, Text, TouchableOpacity, View } from "react-native";

interface ThreadListProps {
  threads: Thread[];
  onSelectThread: (thread: Thread) => void;
  isOwner: boolean;
  onDelete: (threadId: string) => void;
  formatTime: (date: string) => string;
  language: string;
}

export default function ThreadList({
  threads,
  onSelectThread,
  isOwner,
  onDelete,
  formatTime,
  language,
}: ThreadListProps) {
  const isRTL = language === "ar";

  const handleDelete = (threadId: string) => {
    Alert.alert(
      language === "ar" ? "تأكيد الحذف" : "Confirm Delete",
      language === "ar"
        ? "هل أنت متأكد من حذف هذه المحادثة؟"
        : "Are you sure you want to delete this conversation?",
      [
        {
          text: language === "ar" ? "إلغاء" : "Cancel",
          style: "cancel",
        },
        {
          text: language === "ar" ? "حذف" : "Delete",
          style: "destructive",
          onPress: () => onDelete(threadId),
        },
      ]
    );
  };

  const renderEmptyState = () => (
    <View className="flex-1 justify-center items-center p-8">
      <View className="items-center space-y-4">
        {/* Chat Bubbles Icon */}
        <View className="w-20 h-20 bg-gray-100 rounded-full items-center justify-center mb-4">
          <View className="relative">
            <View className="w-8 h-6 bg-blue-200 rounded-full absolute -top-1 -left-1" />
            <View className="w-10 h-8 bg-blue-300 rounded-full" />
          </View>
        </View>

        <Text className="text-gray-500 text-lg font-medium text-center">
          {language === "ar" ? "لا توجد محادثات بعد" : "No conversations yet"}
        </Text>

        <Text className="text-gray-400 text-center text-sm max-w-64">
          {language === "ar"
            ? "ستظهر محادثاتك حول المنتجات هنا"
            : "Your product conversations will appear here"}
        </Text>
      </View>
    </View>
  );

  const renderThreadItem = ({
    item: thread,
    index,
  }: {
    item: Thread;
    index: number;
  }) => (
    <TouchableOpacity
      onPress={() => onSelectThread(thread)}
      className="mx-4 mb-3 p-4 bg-white rounded-2xl shadow-sm border border-gray-100 active:scale-98 active:bg-gray-50"
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 2,
      }}
    >
      <View
        className={`flex-row justify-between items-center ${
          isRTL ? "flex-row-reverse" : ""
        }`}
      >
        <View className="flex-1">
          {/* Thread Title */}
          <View
            className={`flex-row items-center mb-2 ${
              isRTL ? "flex-row-reverse" : ""
            }`}
          >
            <View className="w-3 h-3 bg-blue-500 rounded-full mr-3" />
            <Text
              className="font-semibold text-gray-800 text-base flex-1"
              style={{
                textAlign: isRTL ? "right" : "left",
                writingDirection: isRTL ? "rtl" : "ltr",
              }}
              numberOfLines={1}
            >
              {language === "ar" ? "محادثة حول المنتج" : "Product Conversation"}
            </Text>
          </View>

          {/* Thread Info */}
          <View
            className={`flex-row items-center ${
              isRTL ? "flex-row-reverse" : ""
            }`}
          >
            <Ionicons
              name="time-outline"
              size={14}
              color="#9CA3AF"
              style={{ marginRight: isRTL ? 0 : 6, marginLeft: isRTL ? 6 : 0 }}
            />
            <Text
              className="text-sm text-gray-500"
              style={{ textAlign: isRTL ? "right" : "left" }}
            >
              {formatTime(thread.updated_at)}
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View
          className={`flex-row items-center ${isRTL ? "flex-row-reverse" : ""}`}
        >
          {isOwner && (
            <TouchableOpacity
              onPress={() => handleDelete(thread.thread_id)}
              className="p-3 mr-2 bg-red-50 rounded-full active:bg-red-100"
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="trash-outline" size={18} color="#EF4444" />
            </TouchableOpacity>
          )}

          {/* Arrow Indicator */}
          <View className="p-2">
            <Ionicons
              name={isRTL ? "chevron-back" : "chevron-forward"}
              size={20}
              color="#9CA3AF"
            />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (threads.length === 0) {
    return renderEmptyState();
  }

  return (
    <View className="flex-1 bg-gray-50">
      <FlatList
        data={threads}
        renderItem={renderThreadItem}
        keyExtractor={(item) => item.thread_id}
        contentContainerStyle={{
          paddingTop: 16,
          paddingBottom: 20,
          flexGrow: 1,
        }}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View className="h-1" />}
        // Performance optimizations
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        windowSize={10}
        initialNumToRender={15}
        getItemLayout={(data, index) => ({
          length: 88, // Approximate height of each item
          offset: 88 * index,
          index,
        })}
      />
    </View>
  );
}
