import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
// import { useKeyboard } from "@react-native-community/hooks"; // اختياري

import Backbottun from "@/components/Home/Details/Backbottun";
import ChatInput from "@/components/Home/Details/messaging/ChatInput";
import ProductDetailsN from "@/components/Home/Details/NHome/ProductDetailssN";
import ProductMessagingN from "@/components/Home/Details/NHome/ProductMessagingN";
import UserTopHome from "@/components/Home/UserTopHome";
import ReusableSafeAreaView from "@/components/ReusableSafeAreaView";
import calculateTimeAgo from "@/constants/calculateTimeAgo";
import GetCityName from "@/constants/GetArabicCityName";
import { useAuth } from "@/hooks/useAuth";
import { getProductById } from "@/lib/supabaseAPIS/Products";
import { useProductDetailsNStore } from "@/stores/usePradcutN";

// مكونات محسنة للذاكرة - أسماء أوضح
const UserTopHomeMemo = React.memo(UserTopHome);
const ProductDetailsNMemo = React.memo(ProductDetailsN);
const ProductMessagingNMemo = React.memo(ProductMessagingN);
const BackButtonMemo = React.memo(Backbottun);
const ChatInputMemo = React.memo(ChatInput);

// مكون التحميل المحسن
const LoadingScreen = React.memo(() => (
  <View style={styles.loadingContainer}>
    <ActivityIndicator size="large" color="#FF6E4E" />
    <Text style={styles.loadingText}>جاري التحميل...</Text>
  </View>
));

// مكون الخطأ المحسن
const ErrorScreen = React.memo(
  ({ error, onRetry }: { error: string; onRetry: () => void }) => (
    <View style={styles.errorContainer}>
      <Text style={styles.errorText}>حدث خطأ: {error}</Text>
      <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
        <Text style={styles.retryButtonText}>إعادة المحاولة</Text>
      </TouchableOpacity>
    </View>
  )
);

// أنماط ثابتة خارج الكومبوننت
const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: "#FF6E4E",
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: "#FF6E4E",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});

export default function ProductDetailsPageN() {
  const { lang: language, user } = useAuth();
  const insets = useSafeAreaInsets();
  const screenData = useWindowDimensions();

  const [keyboardVisible, setKeyboardVisible] = useState(false);
  // const keyboard = useKeyboard(); // طريقة بديلة
  // const keyboardVisible = keyboard.keyboardShown;

  const {
    currentProduct,
    productId,
    setCurrentProduct,
    error,
    setLoading,
    setError,
  } = useProductDetailsNStore();

  const isGuest = !user || user.isGuest;

  // دالة تحميل المنتج محسنة
  const loadProduct = useCallback(async () => {
    if (!productId) return;

    setLoading(true);
    setError(null);

    try {
      const { product, error } = await getProductById(productId);

      if (error) {
        const errorMessage =
          typeof error === "object" && error && "message" in error
            ? (error as { message?: string }).message || "Unknown error"
            : "Unknown error";
        setError(errorMessage);
        return;
      }

      if (product) {
        setCurrentProduct(product);
      }
    } catch (err) {
      setError("حدث خطأ في تحميل البيانات");
    } finally {
      setLoading(false);
    }
  }, [productId, setCurrentProduct, setLoading, setError]);

  // تحميل المنتج عند تغيير productId
  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  // معالجة الكيبورد محسنة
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

  // حسابات محسنة باستخدام useMemo
  const timeAgo = useMemo(
    () => calculateTimeAgo(currentProduct?.created_at, language),
    [currentProduct?.created_at, language]
  );

  const city = useMemo(
    () => GetCityName(currentProduct?.location ?? "", language),
    [currentProduct?.location, language]
  );

  // حسابات الشاشة محسنة
  const deviceMetrics = useMemo(() => {
    const isSmallDevice = screenData.width < 350;
    const isTablet = screenData.width >= 768;

    const keyboardVerticalOffset =
      Platform.OS === "ios" ? insets.top + 10 : isSmallDevice ? 10 : 20;

    const chatInputHeight =
      Platform.OS === "ios"
        ? (isSmallDevice ? 50 : 60) + insets.bottom
        : isSmallDevice
        ? 40
        : 50;

    return {
      isSmallDevice,
      isTablet,
      keyboardVerticalOffset,
      chatInputHeight,
    };
  }, [screenData.width, insets.top, insets.bottom]);

  // بيانات المستخدم محسنة
  const userDisplayData = useMemo(() => {
    return {
      fullName: currentProduct?.owner?.fullName ?? "Unknown",
      profileImage: currentProduct?.owner?.profileImage ?? "",
      isLoading: false,
    };
  }, [currentProduct?.owner?.fullName, currentProduct?.owner?.profileImage]);

  // الأنماط الديناميكية محسنة
  const dynamicStyles = useMemo(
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
      }),
    [deviceMetrics]
  );

  if (error) {
    return <ErrorScreen error={error} onRetry={loadProduct} />;
  }

  if (!currentProduct) {
    return <LoadingScreen />;
  }

  return (
    <KeyboardAvoidingView
      style={dynamicStyles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={deviceMetrics.keyboardVerticalOffset}
      enabled={keyboardVisible}
    >
      <View style={dynamicStyles.contentContainer}>
        {/* المحتوى القابل للتمرير */}
        <ReusableSafeAreaView
          contentContainerStyle={dynamicStyles.scrollableContent}
          keyboardShouldPersistTaps="handled"
          dynamicPadding={false}
          showsVerticalScrollIndicator={!deviceMetrics.isSmallDevice}
        >
          <BackButtonMemo tintColor="#FF6E4E" variant="primary" />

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

          <ProductDetailsNMemo />
          <ProductMessagingNMemo />
        </ReusableSafeAreaView>

        {/* مدخل الدردشة المثبت */}
        {!isGuest && <ChatInputMemo language={language} />}
      </View>
    </KeyboardAvoidingView>
  );
}
