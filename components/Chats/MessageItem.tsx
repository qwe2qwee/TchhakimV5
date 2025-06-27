import { LocalMessage } from "@/types/chat-types";
import { Ionicons } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Dimensions,
  Text,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import Modal from "react-native-modal";
import { AudioPlayer } from "./AudioPlayer";

// Get initial dimensions
const { width: initialWidth, height: initialHeight } = Dimensions.get("window");

// Custom hook to handle screen dimensions
const useScreenDimensions = () => {
  const [screenData, setScreenData] = useState(() => {
    const { width, height } = Dimensions.get("window");
    return { width, height };
  });

  useEffect(() => {
    const subscription = Dimensions.addEventListener("change", ({ window }) => {
      setScreenData({ width: window.width, height: window.height });
    });

    return () => subscription?.remove();
  }, []);

  return screenData;
};

// Custom hook to handle audio source resolution
const useAudioSource = (msg: LocalMessage, userId: string | undefined) => {
  const [source, setSource] = useState<string>("");

  useEffect(() => {
    let media: any = msg.media_url;
    if (typeof media === "string") {
      try {
        const trimmed = media.trim();
        if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
          media = JSON.parse(trimmed);
        }
      } catch {
        media = msg.media_url;
      }
    }

    const isMyMessage = msg.sender_id === userId;
    const localPath = media?.audio_uri;
    const remoteUrl = media?.audio_url;

    if (isMyMessage && localPath?.startsWith("file://")) {
      FileSystem.getInfoAsync(localPath).then((info) => {
        if (info.exists) {
          setSource(localPath);
        } else if (remoteUrl) {
          setSource(remoteUrl);
        }
      });
    } else {
      const fallbackSource = remoteUrl || localPath || "";
      setSource(fallbackSource);
    }
  }, [msg.media_url, msg.sender_id, userId]);

  return source;
};

// Interface for dynamic styles
interface DynamicStyles {
  // View styles
  container: ViewStyle;
  chatContainer: ViewStyle;
  messagesList: ViewStyle;
  messageWrapper: ViewStyle;
  myMessageWrapper: ViewStyle;
  messageContainer: ViewStyle;
  myMessage: ViewStyle;
  otherMessage: ViewStyle;
  deletedMessageContainer: ViewStyle;
  messageContent: ViewStyle;
  messageFooter: ViewStyle;
  messageStatusContainer: ViewStyle;
  inputContainer: ViewStyle;
  inputWrapper: ViewStyle;
  sendButton: ViewStyle;
  sendButtonDisabled: ViewStyle;
  typingIndicator: ViewStyle;
  typingDots: ViewStyle;
  dot: ViewStyle;
  dot1: ViewStyle;
  dot2: ViewStyle;
  dot3: ViewStyle;
  modalOverlay: ViewStyle;
  modalContainer: ViewStyle;
  modalHeader: ViewStyle;
  modalButtons: ViewStyle;
  modalButton: ViewStyle;
  cancelButton: ViewStyle;
  deleteButton: ViewStyle;

  // Text styles
  messageText: TextStyle;
  myMessageText: TextStyle;
  otherMessageText: TextStyle;
  deletedMessageText: TextStyle;
  loadingText: TextStyle;
  messageTime: TextStyle;
  myMessageTime: TextStyle;
  otherMessageTime: TextStyle;
  statusText: TextStyle;
  failedText: TextStyle;
  input: TextStyle;
  typingText: TextStyle;
  modalTitle: TextStyle;
  modalMessage: TextStyle;
  cancelButtonText: TextStyle;
  deleteButtonText: TextStyle;

  // Dynamic values
  iconSize: number;
  modalIconSize: number;
}

// Optimized MessageItem component
export const MessageItem = React.memo(
  ({
    item,
    userId,
    deletingId,
    confirmDelete,
    formatTime,
  }: {
    item: LocalMessage;
    userId: string | undefined;
    deletingId: string | null;
    confirmDelete: (id: string) => void;
    formatTime: (date: string) => string;
  }) => {
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const { width, height } = useScreenDimensions();
    const audioSource = useAudioSource(item, userId);

    const isMyMessage = item.sender_id === userId;
    const isDeleted = item.is_deleted;
    const isPending = item.status === "pending";
    const isFailed = item.status === "failed";

    // Memoize dynamic styles
    const dynamicStyles = useMemo(
      () => createDynamicStyles(width, height),
      [width, height] // Only recalculate when dimensions change
    );

    // Memoize media parsing
    const media = useMemo(() => {
      try {
        if (typeof item.media_url === "string") {
          const trimmed = item.media_url.trim();
          if (trimmed.startsWith("{")) return JSON.parse(trimmed);
          if (trimmed.startsWith("[")) return JSON.parse(trimmed);
          if (trimmed.startsWith("http")) return { audio_url: trimmed };
        }
        return item.media_url || {};
      } catch {
        return item.media_url || {};
      }
    }, [item.media_url]);

    // Memoized event handlers
    const handleLongPress = useCallback(() => {
      if (isMyMessage && !isDeleted) setShowDeleteModal(true);
    }, [isMyMessage, isDeleted]);

    const handleDeleteConfirm = useCallback(() => {
      setShowDeleteModal(false);
      confirmDelete(item.message_id);
    }, [confirmDelete, item.message_id]);

    const handleDeleteCancel = useCallback(() => setShowDeleteModal(false), []);

    // Precompute values
    const messageTime = useMemo(
      () => formatTime(item.sent_at || item.timestamp || ""),
      [formatTime, item.sent_at, item.timestamp]
    );

    const isAudio = item.message_type === "audio";

    return (
      <>
        <View
          style={[
            dynamicStyles.messageWrapper,
            isMyMessage && dynamicStyles.myMessageWrapper,
          ]}
        >
          <TouchableOpacity
            style={[
              dynamicStyles.messageContainer,
              isMyMessage
                ? dynamicStyles.myMessage
                : dynamicStyles.otherMessage,
              isDeleted && dynamicStyles.deletedMessageContainer,
            ]}
            onLongPress={handleLongPress}
            delayLongPress={500}
            activeOpacity={0.8}
          >
            <View style={dynamicStyles.messageContent}>
              {isAudio && audioSource ? (
                <AudioPlayer
                  id={item.message_id}
                  source={audioSource}
                  duration={media.audio_duration ?? 0}
                />
              ) : isAudio ? (
                <Text style={dynamicStyles.loadingText}>
                  جاري تحميل الصوت...
                </Text>
              ) : (
                <Text
                  style={[
                    dynamicStyles.messageText,
                    isMyMessage
                      ? dynamicStyles.myMessageText
                      : dynamicStyles.otherMessageText,
                    isDeleted && dynamicStyles.deletedMessageText,
                  ]}
                >
                  {isDeleted ? "🚫 تم حذف الرسالة" : item.content}
                </Text>
              )}

              <View style={dynamicStyles.messageFooter}>
                <Text
                  style={[
                    dynamicStyles.messageTime,
                    isMyMessage
                      ? dynamicStyles.myMessageTime
                      : dynamicStyles.otherMessageTime,
                  ]}
                >
                  {messageTime}
                </Text>

                {isMyMessage && (
                  <View style={dynamicStyles.messageStatusContainer}>
                    {isPending && (
                      <Ionicons
                        name="time-outline"
                        size={dynamicStyles.iconSize}
                        color="#999"
                      />
                    )}
                    {isFailed && (
                      <Ionicons
                        name="alert-circle-outline"
                        size={dynamicStyles.iconSize}
                        color="#ff4444"
                      />
                    )}
                    {!isPending && !isFailed && !isDeleted && (
                      <Ionicons
                        name="checkmark-done"
                        size={dynamicStyles.iconSize}
                        color="rgba(255,255,255,0.8)"
                      />
                    )}
                  </View>
                )}
              </View>

              {/* Status indicators */}
              {isPending && (
                <Text style={dynamicStyles.statusText}>جاري الإرسال...</Text>
              )}
              {isFailed && (
                <Text
                  style={[dynamicStyles.statusText, dynamicStyles.failedText]}
                >
                  فشل الإرسال
                </Text>
              )}
            </View>
          </TouchableOpacity>
        </View>

        {/* Delete confirmation modal */}
        <Modal
          isVisible={showDeleteModal}
          animationIn="fadeIn"
          animationOut="fadeOut"
          animationInTiming={300}
          animationOutTiming={300}
          backdropOpacity={0.1}
          onBackdropPress={handleDeleteCancel}
        >
          <View style={dynamicStyles.modalOverlay}>
            <View style={dynamicStyles.modalContainer}>
              <View style={dynamicStyles.modalHeader}>
                <Ionicons
                  name="trash-outline"
                  size={dynamicStyles.modalIconSize}
                  color="#ff4444"
                />
                <Text style={dynamicStyles.modalTitle}>حذف الرسالة</Text>
              </View>
              <Text style={dynamicStyles.modalMessage}>
                هل أنت متأكد من حذف هذه الرسالة؟
              </Text>
              <View style={dynamicStyles.modalButtons}>
                <TouchableOpacity
                  style={[
                    dynamicStyles.modalButton,
                    dynamicStyles.cancelButton,
                  ]}
                  onPress={handleDeleteCancel}
                >
                  <Text style={dynamicStyles.cancelButtonText}>إلغاء</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    dynamicStyles.modalButton,
                    dynamicStyles.deleteButton,
                  ]}
                  onPress={handleDeleteConfirm}
                  disabled={deletingId === item.message_id}
                >
                  <Text style={dynamicStyles.deleteButtonText}>
                    {deletingId === item.message_id ? "جاري الحذف..." : "حذف"}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </>
    );
  }
);

// Function to create dynamic styles based on screen dimensions
const createDynamicStyles = (width: number, height: number): DynamicStyles => {
  const isTablet = width >= 768;
  const isLandscape = width > height;

  // Dynamic values based on screen size
  const messageMaxWidth = isTablet ? width * 0.6 : width * 0.75;
  const horizontalPadding = isTablet ? 24 : 16;
  const verticalPadding = isTablet ? 12 : 8;
  const borderRadius = isTablet ? 22 : 18;
  const messagePadding = isTablet ? 16 : 12;
  const fontSize = isTablet ? 18 : 16;
  const smallFontSize = isTablet ? 13 : 11;
  const iconSize = isTablet ? 16 : 14;
  const modalIconSize = isTablet ? 28 : 24;
  const modalPadding = isTablet ? 32 : 24;
  const buttonHeight = isTablet ? 48 : 40;

  return {
    // View styles
    container: {
      flex: 1,
      backgroundColor: "#FAFAFA",
    },
    chatContainer: {
      flex: 1,
    },
    messagesList: {
      paddingHorizontal: horizontalPadding,
      paddingVertical: verticalPadding,
      flexGrow: 1,
      justifyContent: "flex-end",
    },
    messageWrapper: {
      marginVertical: isTablet ? 3 : 2,
      width: "100%",
      paddingHorizontal: isTablet ? 6 : 4,
    },
    myMessageWrapper: {
      alignItems: "flex-end",
    },
    messageContainer: {
      flexDirection: "row",
      borderRadius: borderRadius,
      paddingHorizontal: messagePadding,
      paddingVertical: isTablet ? 10 : 8,
      shadowColor: "#000",
      marginVertical: isTablet ? 4 : 3,
      maxWidth: messageMaxWidth,
      alignSelf: "flex-start",
    },
    myMessage: {
      backgroundColor: "#FF6E4E",
      borderBottomRightRadius: isTablet ? 6 : 4,
      alignSelf: "flex-end",
    },
    otherMessage: {
      backgroundColor: "#FFFFFF",
      borderBottomLeftRadius: isTablet ? 6 : 4,
      alignSelf: "flex-start",
    },
    deletedMessageContainer: {
      backgroundColor: "#f0f0f0",
    },
    messageContent: {
      flexShrink: 1,
    },
    messageFooter: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginTop: isTablet ? 4 : 2,
    },
    messageStatusContainer: {
      marginLeft: isTablet ? 6 : 4,
    },
    inputContainer: {
      backgroundColor: "#FFFFFF",
      paddingHorizontal: horizontalPadding,
      paddingVertical: isTablet ? 16 : 12,
      borderTopWidth: 1,
      borderTopColor: "#E0E0E0",
    },
    inputWrapper: {
      flexDirection: "row",
      alignItems: "flex-end",
      backgroundColor: "#FAFAFA",
      borderRadius: isTablet ? 30 : 25,
      paddingHorizontal: horizontalPadding,
      paddingVertical: isTablet ? 10 : 8,
      borderWidth: 1,
      borderColor: "#E0E0E0",
    },
    sendButton: {
      marginLeft: isTablet ? 16 : 12,
      backgroundColor: "#FF6E4E",
      width: buttonHeight,
      height: buttonHeight,
      borderRadius: buttonHeight / 2,
      justifyContent: "center",
      alignItems: "center",
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.2,
      shadowRadius: 2,
    },
    sendButtonDisabled: {
      backgroundColor: "#E0E0E0",
      elevation: 0,
      shadowOpacity: 0,
    },
    typingIndicator: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: horizontalPadding,
      paddingVertical: verticalPadding,
      backgroundColor: "#FFFFFF",
    },
    typingDots: {
      flexDirection: "row",
      alignItems: "center",
      marginRight: verticalPadding,
    },
    dot: {
      width: isTablet ? 8 : 6,
      height: isTablet ? 8 : 6,
      borderRadius: isTablet ? 4 : 3,
      backgroundColor: "#707070",
      marginHorizontal: 1,
    },
    dot1: {
      opacity: 0.4,
    },
    dot2: {
      opacity: 0.6,
    },
    dot3: {
      opacity: 0.8,
    },
    modalOverlay: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    modalContainer: {
      backgroundColor: "#FFFFFF",
      borderRadius: isTablet ? 20 : 16,
      padding: modalPadding,
      marginHorizontal: isTablet ? 48 : 32,
      minWidth: isTablet ? 350 : 280,
      maxWidth: isTablet ? width * 0.6 : width * 0.8,
    },
    modalHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: isTablet ? 20 : 16,
    },
    modalButtons: {
      flexDirection: isLandscape && isTablet ? "row" : "column",
      justifyContent: "space-between",
      gap: isTablet ? 16 : 12,
    },
    modalButton: {
      flex: isLandscape && isTablet ? 1 : undefined,
      paddingVertical: isTablet ? 16 : 12,
      paddingHorizontal: isTablet ? 32 : 24,
      borderRadius: isTablet ? 12 : 8,
      alignItems: "center",
      minHeight: isTablet ? 52 : 44,
      justifyContent: "center",
    },
    cancelButton: {
      backgroundColor: "#F5F5F5",
      borderWidth: 1,
      borderColor: "#E0E0E0",
    },
    deleteButton: {
      backgroundColor: "#ff4444",
    },

    // Text styles
    messageText: {
      fontSize: fontSize,
      lineHeight: isTablet ? 26 : 22,
      marginBottom: isTablet ? 6 : 4,
      flexShrink: 1,
      flexWrap: "wrap",
    },
    myMessageText: {
      color: "#FFFFFF",
    },
    otherMessageText: {
      color: "#000000",
    },
    deletedMessageText: {
      color: "#707070",
      fontStyle: "italic",
    },
    loadingText: {
      color: "#666",
      fontSize: isTablet ? 16 : 14,
      fontStyle: "italic",
    },
    messageTime: {
      fontSize: smallFontSize,
      opacity: 0.7,
    },
    myMessageTime: {
      color: "#FFFFFF",
    },
    otherMessageTime: {
      color: "#707070",
    },
    statusText: {
      fontSize: smallFontSize,
      color: "#707070",
      marginTop: isTablet ? 4 : 2,
    },
    failedText: {
      color: "#ff4444",
    },
    input: {
      flex: 1,
      fontSize: fontSize,
      color: "#000000",
      maxHeight: isTablet ? 120 : 100,
      minHeight: buttonHeight,
      textAlignVertical: "center",
      paddingVertical: isTablet ? 10 : 8,
    },
    typingText: {
      fontSize: isTablet ? 14 : 12,
      color: "#707070",
      fontStyle: "italic",
    },
    modalTitle: {
      fontSize: isTablet ? 20 : 18,
      fontWeight: "600",
      color: "#333",
      marginLeft: isTablet ? 12 : 8,
    },
    modalMessage: {
      fontSize: isTablet ? 18 : 16,
      color: "#666",
      marginBottom: isTablet ? 28 : 24,
      textAlign: "center",
      lineHeight: isTablet ? 26 : 22,
    },
    cancelButtonText: {
      fontSize: isTablet ? 18 : 16,
      fontWeight: "500",
      color: "#666",
    },
    deleteButtonText: {
      fontSize: isTablet ? 18 : 16,
      fontWeight: "500",
      color: "#FFFFFF",
    },

    // Dynamic values
    iconSize: iconSize,
    modalIconSize: modalIconSize,
  };
};
