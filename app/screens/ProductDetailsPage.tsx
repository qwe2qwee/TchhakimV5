import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  Platform,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
// import { useKeyboard } from "@react-native-community/hooks"; // اختياري - إذا كنت تستخدم المكتبة

import Backbottun from "@/components/Home/Details/Backbottun";
import ChatInput from "@/components/Home/Details/messaging/ChatInput";
import ProductDetailss from "@/components/Home/Details/ProductDetails";
import ProductMessaging from "@/components/Home/Details/ProductMessaging";
import UserTopHome from "@/components/Home/UserTopHome";
import ReusableSafeAreaView from "@/components/ReusableSafeAreaView";
import calculateTimeAgo from "@/constants/calculateTimeAgo";
import GetCityName from "@/constants/GetArabicCityName";
import { useAuth } from "@/hooks/useAuth";
import { useProductDetailsStore } from "@/stores/useProductDetails";

// مكونات محسنة للذاكرة - أسماء أوضح
const UserTopHomeMemo = React.memo(UserTopHome);
const ProductDetailsMemo = React.memo(ProductDetailss);
const ProductMessagingMemo = React.memo(ProductMessaging);
const BackButtonMemo = React.memo(Backbottun);
const ChatInputMemo = React.memo(ChatInput);

export default function ProductDetailsPage() {
  const { currentProduct } = useProductDetailsStore();
  const { lang: language, user } = useAuth();
  const insets = useSafeAreaInsets();
  const screenData = useWindowDimensions(); // استخدام الـ hook المدمج بدلاً من الاشتراك يدويًا

  const [keyboardVisible, setKeyboardVisible] = useState(false);
  // const keyboard = useKeyboard(); // طريقة بديلة باستخدام مكتبة hooks
  // const keyboardVisible = keyboard.keyboardShown;

  // تحميل احتياطي عند غياب المنتج
  if (!currentProduct) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#FFFFFF",
        }}
      >
        <ActivityIndicator size="large" color="#FF6E4E" />
      </View>
    );
  }

  const isGuest = !user || user.isGuest;

  // حسابات محسنة باستخدام useMemo
  const timeAgo = useMemo(
    () => calculateTimeAgo(currentProduct?.created_at, language),
    [currentProduct?.created_at, language]
  );

  const city = useMemo(
    () => GetCityName(currentProduct?.city ?? "", language),
    [currentProduct?.city, language]
  );

  // حسابات الشاشة محسنة
  const deviceMetrics = useMemo(() => {
    const isSmallDevice = screenData.width < 350;
    const isTablet = screenData.width >= 768;

    const chatInputHeight =
      Platform.OS === "ios"
        ? (isSmallDevice ? 50 : 60) + insets.bottom
        : isSmallDevice
        ? 40
        : 50;

    return {
      isSmallDevice,
      isTablet,
      chatInputHeight,
    };
  }, [screenData.width, insets.bottom]);

  // معالجة الكيبورد بشكل محسن
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      "keyboardDidShow",
      () => setKeyboardVisible(true)
    );

    const keyboardDidHideListener = Keyboard.addListener(
      "keyboardDidHide",
      () => setKeyboardVisible(false)
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  // بيانات المستخدم محسنة
  const userDisplayData = useMemo(
    () => ({
      fullName: currentProduct.owner.fullName ?? "Unknown",
      profileImage: currentProduct.owner.profileImage ?? "",
      isLoading: false,
    }),
    [currentProduct.owner.fullName, currentProduct.owner.profileImage]
  );

  // الأنماط محسنة
  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          flex: 1,
          backgroundColor: "#FFFFFF",
        },
        contentContainer: {
          flex: 1,
        },
        scrollableContent: {
          paddingHorizontal: deviceMetrics.isSmallDevice
            ? 4
            : deviceMetrics.isTablet
            ? 4
            : 4,
          paddingBottom: deviceMetrics.chatInputHeight + 30,
        },
        backbtton: {
          justifyContent: "flex-start",
          paddingHorizontal: 0,
          margin: 0,
        },
      }),
    [deviceMetrics]
  );

  // تحسين keyboardVerticalOffset
  const keyboardVerticalOffset = useMemo(
    () => (Platform.OS === "ios" ? insets.top + 10 : 0),
    [insets.top]
  );

  return (
    <View style={styles.contentContainer}>
      {/* المحتوى القابل للتمرير */}
      <ReusableSafeAreaView
        contentContainerStyle={styles.scrollableContent}
        keyboardShouldPersistTaps="handled"
        dynamicPadding={false}
        showsVerticalScrollIndicator={!deviceMetrics.isSmallDevice}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "#FFFFFF",
            justifyContent: "flex-end",
          }}
        >
          <BackButtonMemo
            variant="ghost"
            containerStyle={styles.backbtton}
            go="r"
          />

          <UserTopHomeMemo
            timeAgo={timeAgo}
            city={city}
            lang={language}
            isOwner={true}
            item={currentProduct}
            userId={user?.id || ""}
            isGuest={isGuest}
            userDisplayData={userDisplayData}
          />

          <ProductDetailsMemo />
        </View>
        <ProductMessagingMemo />
      </ReusableSafeAreaView>
      {/* مدخل الدردشة المثبت */}
      {!isGuest && <ChatInputMemo language={language} />}
    </View>
  );
}
