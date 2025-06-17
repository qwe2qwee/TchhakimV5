import { Message } from "@/types/product";
import React from "react";
import { ScrollView, View } from "react-native";
import ChatInput from "./ChatInput";
import MessageBubble from "./MessageBubble";

interface ChatViewProps {
  messages: Message[];
  userId: string;
  newMessage: string;
  setNewMessage: (text: string) => void;
  sendMessage: () => void;
  updateMessage: (id: string, oldMessage: string) => void;
  deleteMessage: (id: string) => void;
  language: string;
}

export default function ChatView({
  messages,
  userId,
  newMessage,
  setNewMessage,
  sendMessage,
  updateMessage,
  deleteMessage,
  language,
}: ChatViewProps) {
  return (
    <View className="flex-1">
      <ScrollView className="flex-1 px-4">
        {messages.map((msg) => (
          <MessageBubble
            key={msg.message_id}
            message={msg}
            isMyMessage={msg.sender_id === userId}
            language={language}
            onEdit={() => updateMessage(msg.message_id, msg.message)}
            onDelete={() => deleteMessage(msg.message_id)}
          />
        ))}
      </ScrollView>

      <ChatInput
        value={newMessage}
        onChange={setNewMessage}
        onSend={sendMessage}
        disabled={!newMessage.trim()}
        language={language}
      />
    </View>
  );
}
