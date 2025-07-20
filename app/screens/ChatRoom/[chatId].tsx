import { InputToolbar } from "@/components/Chats/InputToolbar";
import MessageList from "@/components/Chats/MessageList";
import BackButton from "@/components/Home/Details/Backbottun";
import { THEME } from "@/constants";
import { useChatLifecycle } from "@/hooks/chatRoom/useChatLifecycle";
import { useAuth } from "@/hooks/useAuth";
import { useResponsive } from "@/hooks/useResponsive";
import formatLastSeen from "@/utils/formatTime";
import { Image } from "expo-image";
import React, { useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// BlurHash لصورة شخصية افتراضية
const DEFAULT_AVATAR_BLURHASH =
  "|rF?hV%2WCj[ayj[a|j[az_NaeWBj@ayfRayfQfQM{M|azj[azf6fQfQfQIpWXofj[ayj[j[fQayWCoeoeaya}j[ayfQa{oLj?j[WVj[ayayj[fQoff7azayj[ayj[j[ayofayayayj[fQj[ayayj[ayfjj[j[ayjuayj[";

const ChatRoom = () => {
  const { lang } = useAuth();
  const { isSmallScreen, isMediumScreen, isLargeScreen } = useResponsive();
  const [imageLoadError, setImageLoadError] = useState(false);

  // تحديد اتجاه التطبيق بناءً على اللغة
  const isRTL = lang === "ar";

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
    partnerInfo,
    handleSend,
    startVoiceRecording,
    stopAndSendRecording,
    confirmDelete,
    userId,
  } = useChatLifecycle();

  // دالة لمعالجة أخطاء تحميل الصورة
  const handleImageError = () => {
    setImageLoadError(true);
  };

  // دالة لمعالجة نجاح تحميل الصورة
  const handleImageLoad = () => {
    setImageLoadError(false);
  };

  // تحديد الـ styles بناءً على حجم الشاشة واتجاه النص
  const dynamicStyles = StyleSheet.create({
    header: {
      ...styles.header,
      paddingVertical: isSmallScreen ? 2 : isMediumScreen ? 2 : 4,
      paddingHorizontal: isSmallScreen ? THEME.SPACING.sm : THEME.SPACING.md,
    },
    partnerName: {
      ...styles.partnerName,
      fontSize: isSmallScreen ? 16 : isMediumScreen ? 18 : 20,
      textAlign: isRTL ? "right" : "left",
      writingDirection: isRTL ? "rtl" : "ltr",
    },
    lastSeenText: {
      ...styles.lastSeenText,
      fontSize: isSmallScreen ? 11 : isMediumScreen ? 13 : 14,
      textAlign: isRTL ? "right" : "left",
      writingDirection: isRTL ? "rtl" : "ltr",
    },
    avatar: {
      ...styles.avatar,
      width: isSmallScreen ? 36 : isMediumScreen ? 42 : 48,
      height: isSmallScreen ? 36 : isMediumScreen ? 42 : 48,
      borderRadius: isSmallScreen ? 18 : isMediumScreen ? 21 : 24,
    },
    backButtonContainer: {
      ...styles.backButtonContainer,
      minWidth: isSmallScreen ? 24 : 30,
      paddingVertical: isSmallScreen ? 6 : 8,
    },
    partnerInfoContainer: {
      ...styles.partnerInfoContainer,
      paddingLeft: isSmallScreen ? THEME.SPACING.sm : THEME.SPACING.md,
    },
  });

  // إنشاء مصدر الصورة مع إعدادات متقدمة
  const getImageSource = () => {
    if (!partnerInfo?.image || imageLoadError) {
      return null;
    }

    return {
      uri: partnerInfo.image,
      // إضافة headers للمصادقة إذا لزم الأمر
      headers: {
        "User-Agent": "MyApp/1.0",
      },
      // تحسين التخزين المؤقت باستخدام الاسم بدلاً من ID
      cacheKey: `avatar_${partnerInfo.name || "default"}`,
    };
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.content}>
            {/* هيدر الشاشة */}
            <View style={dynamicStyles.header}>
              <BackButton
                go="l"
                variant="ghost"
                tintColor={THEME.COLORS.textDark}
                containerStyle={dynamicStyles.backButtonContainer}
              />

              {partnerInfo && (
                <View style={dynamicStyles.partnerInfoContainer}>
                  <View style={styles.partnerDetails}>
                    <Text style={dynamicStyles.partnerName} numberOfLines={1}>
                      {partnerInfo.name}
                    </Text>
                    <Text style={dynamicStyles.lastSeenText}>
                      {formatLastSeen(partnerInfo.lastSeen, lang)}
                    </Text>
                  </View>

                  {/* Expo Image محسن */}
                  <Image
                    source={getImageSource()}
                    placeholder={{
                      blurhash: DEFAULT_AVATAR_BLURHASH,
                    }}
                    style={dynamicStyles.avatar}
                    contentFit="cover"
                    contentPosition="center"
                    transition={{
                      duration: 300,
                      effect: "cross-dissolve",
                      timing: "ease-in-out",
                    }}
                    cachePolicy="memory-disk"
                    priority="high"
                    allowDownscaling={true}
                    autoplay={false}
                    blurRadius={0}
                    recyclingKey={`avatar_${partnerInfo.name}`}
                    onLoad={handleImageLoad}
                    onError={handleImageError}
                    onLoadStart={() => {
                      // يمكن إضافة loading indicator هنا
                    }}
                    onLoadEnd={() => {
                      // انتهاء التحميل
                    }}
                    // تحسين الأداء
                    decodeFormat="rgb"
                    // إضافة accessibility
                    accessibilityLabel={`صورة ${partnerInfo.name}`}
                    accessible={true}
                  />
                </View>
              )}
            </View>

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
    backgroundColor: THEME.COLORS.background,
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 2,
    paddingHorizontal: THEME.SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: THEME.COLORS.border || "#e1e1e1",
    backgroundColor: THEME.COLORS.background,
    // تحسينات بصرية
  },
  backButtonContainer: {
    paddingHorizontal: 0,
    paddingVertical: 8,
    justifyContent: "center",
    alignItems: "center",
    minWidth: 30,
  },
  partnerInfoContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    paddingLeft: THEME.SPACING.md,
  },
  partnerDetails: {
    flex: 1,
    alignItems: "flex-end", // محاذاة النص لليمين للعربية
  },
  partnerName: {
    fontSize: 18,
    fontWeight: "700",
    color: THEME.COLORS.textDark,
    textAlign: "right",
    marginBottom: 2,
  },
  lastSeenText: {
    fontSize: 13,
    color: THEME.COLORS.secondary || "#666",
    textAlign: "right",
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    marginLeft: 12,
    backgroundColor: THEME.COLORS.background || "#f8f9fa",
    borderWidth: 2,
    borderColor: THEME.COLORS.background || "#ffffff",
  },
});

export default ChatRoom;
