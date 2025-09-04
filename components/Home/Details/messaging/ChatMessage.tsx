// ChatMessage.tsx
import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface ChatMessageProps {
  language?: string;
  userName?: string;
  timestamp?: string;
  messageText?: string;
}

const ChatMessage: React.FC<ChatMessageProps> = ({
  language = "en",
  userName = "حسين رمضان",
  timestamp = "منذ 5 دقائق",
  messageText = "انتي هسي وين تدور تشيفا كاميرا هناك",
}) => {
  const isRTL = language === "en";

  return (
    <View style={styles.container}>
      {/* Header */}
      <View
        style={[
          styles.header,
          { flexDirection: isRTL ? "row" : "row-reverse" },
        ]}
      >
        {/* Three dots menu */}
        <View style={styles.menuDots}>
          <View style={styles.dot} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>

        {/* Avatar + name + timestamp */}
        <View
          style={[
            styles.userInfo,
            { flexDirection: isRTL ? "row-reverse" : "row" },
          ]}
        >
          <View style={styles.avatarOuter}>
            <View style={styles.avatarInner}>
              <Text style={styles.avatarIcon}>👤</Text>
            </View>
          </View>

          <View
            style={[
              styles.userText,
              {
                marginRight: isRTL ? 8 : 0,
                marginLeft: isRTL ? 0 : 8,
                alignItems: isRTL ? "flex-end" : "flex-start",
              },
            ]}
          >
            <Text
              style={[styles.userName, { textAlign: isRTL ? "right" : "left" }]}
            >
              {userName}
            </Text>
            <Text
              style={[
                styles.timestamp,
                { textAlign: isRTL ? "right" : "left" },
              ]}
            >
              {timestamp}
            </Text>
          </View>
        </View>
      </View>

      {/* Message bubble */}
      <View
        style={[
          styles.messageWrapper,
          { alignItems: isRTL ? "flex-end" : "flex-start" },
        ]}
      >
        <View style={styles.messageBubble}>
          <Text
            style={[
              styles.messageText,
              {
                textAlign: isRTL ? "right" : "left",
                writingDirection: isRTL ? "rtl" : "ltr",
              },
            ]}
          >
            {messageText}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default ChatMessage;

const styles = StyleSheet.create({
  container: {
    maxWidth: "96%",
    alignSelf: "center",
    backgroundColor: "#F9FAFB",
    width: "95%",
    padding: 16,
    marginVertical: 6,
  },
  header: {
    justifyContent: "space-between",
    marginBottom: 8,
  },
  menuDots: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
    marginTop: 4,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#9CA3AF",
    marginVertical: 2,
  },
  userInfo: {
    alignItems: "flex-start",
  },
  avatarOuter: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#2DD4BF",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInner: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#14B8A6",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarIcon: {
    fontSize: 12,
    color: "#FFF",
  },
  userText: {
    // Margin and alignment will be set dynamically based on language
  },
  userName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1F2937",
  },
  timestamp: {
    fontSize: 12,
    color: "#EF4444",
  },
  messageWrapper: {
    width: "100%",
  },
  messageBubble: {
    borderRadius: 12,
    padding: 12,
    backgroundColor: "#FFFFFF",
    maxWidth: "85%",
  },
  messageText: {
    fontSize: 14,
    color: "#374151",
    lineHeight: 20,
  },
});

// استخدام المكون:
// <ChatMessage language="ar" userName="حسين رمضان" timestamp="منذ 5 دقائق" messageText="مرحبا كيف الحال؟" />
// <ChatMessage language="en" userName="John Doe" timestamp="5 minutes ago" messageText="Hello, how are you?" />
