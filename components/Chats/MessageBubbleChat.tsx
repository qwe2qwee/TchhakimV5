import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

type Message = {
  content: string;
  sent_at: string | number | Date;
  __status: "sending" | "delivered" | "failed";
  is_read?: boolean;
};

type MessageBubbleChatProps = {
  message: Message;
  isCurrentUser: boolean;
};

const MessageBubbleChat: React.FC<MessageBubbleChatProps> = ({
  message,
  isCurrentUser,
}) => {
  // Show read status only for current user's delivered messages
  const showReadStatus = isCurrentUser && message.__status === "delivered";

  return (
    <View
      style={[
        styles.bubbleContainer,
        isCurrentUser ? styles.currentUserBubble : styles.otherUserBubble,
      ]}
    >
      <Text style={styles.messageText}>{message.content}</Text>

      <View style={styles.statusContainer}>
        <Text style={styles.timeText}>
          {new Date(message.sent_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </Text>

        {showReadStatus && (
          <Text
            style={[
              styles.readStatus,
              message.is_read ? styles.read : styles.unread,
            ]}
          >
            {message.is_read ? "✓✓" : "✓"}
          </Text>
        )}

        {message.__status === "sending" && (
          <ActivityIndicator size={12} color="#999" />
        )}

        {message.__status === "failed" && (
          <Text style={styles.failedStatus}>!</Text>
        )}
      </View>
    </View>
  );
};
const styles = StyleSheet.create({
  statusContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginTop: 4,
  },
  statusIcon: {
    marginLeft: 4,
    fontSize: 12,
  },
  bubbleContainer: {
    maxWidth: "80%",
    padding: 12,
    borderRadius: 16,
    marginVertical: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  currentUserBubble: {
    alignSelf: "flex-end",
    backgroundColor: "#dcf8c6",
    borderBottomRightRadius: 4,
  },
  otherUserBubble: {
    alignSelf: "flex-start",
    backgroundColor: "#ffffff",
    borderBottomLeftRadius: 4,
  },
  currentUserText: {
    color: "#000",
    fontSize: 16,
  },
  otherUserText: {
    color: "#000",
    fontSize: 16,
  },
  timeText: {
    fontSize: 10,
    marginTop: 4,
    textAlign: "right",
  },
  currentUserTime: {
    color: "#666",
  },
  otherUserTime: {
    color: "#999",
  },
  readStatus: {
    marginLeft: 4,
    fontSize: 12,
  },
  read: {
    color: "#4FC3F7", // Blue check for read
  },
  unread: {
    color: "#BDBDBD", // Gray check for unread
  },
  failedStatus: {
    marginLeft: 4,
    color: "#F44336",
    fontWeight: "bold",
  },
});

export default MessageBubbleChat;
