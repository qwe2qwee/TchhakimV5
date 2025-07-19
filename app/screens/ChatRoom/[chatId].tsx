import { InputToolbar } from "@/components/Chats/InputToolbar";
import MessageList from "@/components/Chats/MessageList";
import BackButton from "@/components/Home/Details/Backbottun";
import { THEME } from "@/constants";
import { useChatLifecycle } from "@/hooks/chatRoom/useChatLifecycle";
import React from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const ChatRoom = () => {
  const {
    flatListRef,
    messages,
    isLoading,
    isComponentMounted,
    input,
    isVoiceRecording,
    hasRecordingPermission,
    deletingId,
    handleInputChange,
    handleSend,
    startVoiceRecording,
    stopAndSendRecording,
    confirmDelete,
    userId,
  } = useChatLifecycle();

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.content}>
            {/* زر الرجوع */}
            <BackButton
              containerStyle={{
                paddingHorizontal: THEME.SPACING.lg,
                justifyContent: "flex-end",
                marginBottom: 0,
              }}
            />

            {/* قائمة الرسائل */}
            <View style={styles.messagesContainer}>
              <MessageList
                ref={flatListRef}
                messages={messages}
                confirmDelete={confirmDelete}
                isLoading={isLoading}
                deletingId={deletingId}
                isComponentMounted={isComponentMounted}
                userId={userId}
              />
            </View>

            {/* شريط الإدخال */}
            <InputToolbar
              input={input}
              isVoiceRecording={isVoiceRecording}
              hasRecordingPermission={hasRecordingPermission}
              isLoading={isLoading}
              isComponentMounted={isComponentMounted}
              onInputChange={handleInputChange}
              onSend={handleSend}
              onStartRecording={startVoiceRecording}
              onStopRecording={stopAndSendRecording}
            />
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
  },
});

export default ChatRoom;
