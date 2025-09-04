import { useChatStore } from "@/stores/useChatStore";
import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  Dimensions,
  Keyboard,
  Platform,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface ChatInputProps {
  language?: string;
}

export default function ChatInput({ language }: ChatInputProps) {
  const { newMessage, setNewMessage, sendMessage, scrollToBottom } =
    useChatStore();
  const insets = useSafeAreaInsets();
  const [sending, setSending] = useState(false);

  const inputRef = useRef<TextInput>(null);
  const [inputHeight, setInputHeight] = useState(40);
  const [screenData, setScreenData] = useState(Dimensions.get("window"));

  // حالة الكيبورد
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  const disabled = !newMessage.trim();
  const isRTL = language === "ar";

  // Dynamic sizing based on screen dimensions
  const isSmallDevice = screenData.width < 350;
  const isMediumDevice = screenData.width >= 350 && screenData.width < 400;

  // Dynamic dimensions
  const containerPadding = isSmallDevice ? 14 : 15;
  const inputPadding = isSmallDevice ? 8 : 12;
  const buttonSize = isSmallDevice ? 36 : 44;
  const iconSize = isSmallDevice ? 16 : 20;
  const maxInputHeight = screenData.height * 0.15; // Max 15% of screen height
  const minInputHeight = isSmallDevice ? 36 : 40;

  useEffect(() => {
    const subscription = Dimensions.addEventListener("change", ({ window }) => {
      setScreenData(window);
    });

    return () => subscription?.remove();
  }, []);

  // إضافة مستمعين للكيبورد
  useEffect(() => {
    const showSubscription = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      (event) => {
        setKeyboardHeight(event.endCoordinates.height);
        setIsKeyboardVisible(true);
      }
    );

    const hideSubscription = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => {
        setKeyboardHeight(0);
        setIsKeyboardVisible(false);
      }
    );

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  const handleSend = async () => {
    if (disabled || sending) return;

    setSending(true);
    Keyboard.dismiss();

    try {
      await sendMessage();
      scrollToBottom();
      setInputHeight(minInputHeight);
    } catch (e) {
      Alert.alert("Error", "Couldn't send the message.");
    } finally {
      setSending(false);
    }
  };

  const handleContentSizeChange = useCallback(
    (event: any) => {
      const { height } = event.nativeEvent.contentSize;
      const newHeight = Math.max(
        minInputHeight,
        Math.min(maxInputHeight, height)
      );
      setInputHeight((prev) => (prev !== newHeight ? newHeight : prev));
    },
    [minInputHeight, maxInputHeight]
  );

  // Auto-focus input when component mounts
  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View
      style={{
        flexDirection: isRTL ? "row-reverse" : "row",
        alignItems: "flex-end",
        paddingHorizontal: containerPadding,
        paddingTop: containerPadding,
        paddingBottom: isKeyboardVisible
          ? Platform.OS === "ios"
            ? containerPadding
            : insets.bottom + containerPadding
          : insets.bottom + containerPadding,
        borderTopWidth: 1,
        borderTopColor: "#E5E7EB",
        position: "absolute",
        bottom: isKeyboardVisible ? insets.bottom + 8 : 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        backgroundColor: "white", // إضافة خلفية بيضاء
      }}
    >
      <View
        style={{
          flex: 1,
          marginRight: isRTL ? 0 : 8,
          marginLeft: isRTL ? 8 : 0,
        }}
      >
        <TextInput
          ref={inputRef}
          style={{
            borderWidth: 1,
            borderColor: "#D1D5DB",
            borderRadius: Math.min(20, inputHeight / 2),
            paddingHorizontal: inputPadding,
            paddingVertical: Platform.OS === "ios" ? 8 : 6,

            fontSize: isSmallDevice ? 14 : 16,
            lineHeight: isSmallDevice ? 18 : 20,
            maxHeight: maxInputHeight,
            minHeight: minInputHeight,
            textAlign: isRTL ? "right" : "left",
            writingDirection: isRTL ? "rtl" : "ltr",
            backgroundColor: "#F9FAFB",
          }}
          placeholder={
            language === "ar" ? "اكتب رسالة..." : "Type a message..."
          }
          placeholderTextColor="#9CA3AF"
          value={newMessage}
          onChangeText={setNewMessage}
          onSubmitEditing={handleSend}
          onContentSizeChange={handleContentSizeChange}
          returnKeyType="send"
          multiline
          textAlignVertical="center"
          blurOnSubmit={false}
        />
      </View>

      <TouchableOpacity
        onPress={handleSend}
        disabled={disabled}
        style={{
          width: buttonSize,
          height: buttonSize,
          borderRadius: buttonSize / 2,
          backgroundColor: disabled ? "#D1D5DB" : "#3B82F6",
          justifyContent: "center",
          alignItems: "center",
        }}
        activeOpacity={0.8}
      >
        <Ionicons
          name={isRTL ? "send" : "send"}
          size={iconSize}
          color={disabled ? "#9CA3AF" : "white"}
          style={{
            transform: [{ scaleX: isRTL ? -1 : 1 }],
          }}
        />
      </TouchableOpacity>
    </View>
  );
}
