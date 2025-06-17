import { Thread } from "@/types/product";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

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
  return (
    <View className="flex-1">
      {threads.map((thread) => (
        <TouchableOpacity
          key={thread.thread_id}
          onPress={() => onSelectThread(thread)}
          className="p-4 border-b border-gray-200 bg-white"
        >
          <View className="flex-row justify-between items-center">
            {isOwner && (
              <TouchableOpacity
                onPress={() => onDelete(thread.thread_id)}
                className="p-2"
              >
                <Ionicons name="trash-outline" size={24} color="#EF4444" />
              </TouchableOpacity>
            )}
            <View className="flex-1">
              <Text className="font-semibold text-gray-800">
                {language === "ar"
                  ? "محادثة حول المنتج"
                  : "Product Conversation"}
              </Text>
              <Text className="text-sm text-gray-500 mt-1">
                {formatTime(thread.updated_at)}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
}
