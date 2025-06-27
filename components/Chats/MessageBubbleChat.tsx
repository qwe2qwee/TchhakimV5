import { MESSAGE_STATUS } from "@/lib/services/chat-service";
import { LocalMessage } from "@/types/chat-types";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type MessageBubbleChatProps = {
  message: LocalMessage;
  isCurrentUser: boolean;
  onRetry?: () => void;
  onDelete?: (messageId: string) => void;
};

const MessageBubbleChat: React.FC<MessageBubbleChatProps> = ({
  message,
  isCurrentUser,
  onRetry,
  onDelete,
}) => {
  const [showOptions, setShowOptions] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isPending = message.status === MESSAGE_STATUS.PENDING;
  const isFailed = message.status === MESSAGE_STATUS.FAILED;
  const isSent = message.status === MESSAGE_STATUS.SENT;
  const isDeleted = message.is_deleted;

  const showReadStatus = isCurrentUser && isSent;

  const handleLongPress = () => {
    if (isCurrentUser && !isDeleted) {
      setShowOptions(true);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Message",
      "Are you sure you want to delete this message?",
      [
        {
          text: "Cancel",
          style: "cancel",
          onPress: () => setShowOptions(false),
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setIsDeleting(true);
            setShowOptions(false);
            if (onDelete) {
              await onDelete(message.message_id);
            }
            setIsDeleting(false);
          },
        },
      ]
    );
  };

  // If message is deleted, show deleted placeholder
  if (isDeleted) {
    return (
      <View
        style={[
          styles.bubbleContainer,
          styles.deletedBubble,
          isCurrentUser ? styles.currentUserBubble : styles.otherUserBubble,
        ]}
      >
        <Text style={styles.deletedText}>
          {isCurrentUser
            ? "You deleted this message"
            : "This message was deleted"}
        </Text>
        <View style={styles.statusContainer}>
          <Text style={styles.timeText}>
            {new Date(message.sent_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <>
      <TouchableOpacity
        onLongPress={handleLongPress}
        activeOpacity={0.8}
        style={[
          styles.bubbleContainer,
          isCurrentUser ? styles.currentUserBubble : styles.otherUserBubble,
          isFailed && styles.failedBubble,
        ]}
      >
        {isDeleting && (
          <View style={styles.deletingOverlay}>
            <ActivityIndicator size="small" color="#fff" />
          </View>
        )}

        <Text style={[styles.messageText, isFailed && styles.failedText]}>
          {message.content}
        </Text>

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

          {isPending && <ActivityIndicator size={12} color="#999" />}
          {isFailed && <Text style={styles.failedStatus}>!</Text>}
        </View>

        {isFailed && isCurrentUser && (
          <TouchableOpacity onPress={onRetry}>
            <Text style={styles.retryText}>Tap to retry</Text>
          </TouchableOpacity>
        )}
      </TouchableOpacity>

      {/* Options Menu */}
      {showOptions && (
        <View style={styles.optionsContainer}>
          <TouchableOpacity style={styles.optionButton} onPress={handleDelete}>
            <Text style={styles.deleteButtonText}>🗑️ Delete</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.optionButton, styles.cancelButton]}
            onPress={() => setShowOptions(false)}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  bubbleContainer: {
    maxWidth: "80%",
    padding: 12,
    borderRadius: 16,
    marginVertical: 4,
    position: "relative",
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
  statusContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginTop: 4,
  },
  timeText: {
    fontSize: 10,
    marginTop: 4,
    textAlign: "right",
  },
  readStatus: {
    marginLeft: 4,
    fontSize: 12,
  },
  read: {
    color: "#4FC3F7",
  },
  unread: {
    color: "#BDBDBD",
  },
  failedStatus: {
    marginLeft: 4,
    color: "#F44336",
    fontWeight: "bold",
  },
  failedBubble: {
    backgroundColor: "#ffebee",
    borderColor: "#ffcdd2",
    borderWidth: 1,
  },
  failedText: {
    color: "#b71c1c",
  },
  retryText: {
    color: "#d32f2f",
    fontSize: 12,
    marginTop: 4,
    textAlign: "right",
    textDecorationLine: "underline",
  },
  deletedBubble: {
    backgroundColor: "#f5f5f5",
    borderColor: "#e0e0e0",
    borderWidth: 1,
  },
  deletedText: {
    fontSize: 14,
    fontStyle: "italic",
    color: "#757575",
  },
  deletingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.3)",
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  optionsContainer: {
    position: "absolute",
    right: 20,
    backgroundColor: "#fff",
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    zIndex: 1000,
  },
  optionButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  cancelButton: {
    borderBottomWidth: 0,
  },
  deleteButtonText: {
    color: "#F44336",
    fontSize: 16,
    fontWeight: "500",
  },
  cancelButtonText: {
    color: "#757575",
    fontSize: 16,
  },
});

export default MessageBubbleChat;
