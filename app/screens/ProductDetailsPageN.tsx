import Backbottun from "@/components/Home/Details/Backbottun";
import ChatInput from "@/components/Home/Details/messaging/ChatInput";
import ProductDetailsN from "@/components/Home/Details/NHome/ProductDetailssN";
import ProductMessagingN from "@/components/Home/Details/NHome/ProductMessagingN";
import UserTopHome from "@/components/Home/UserTopHome";
import ReusableSafeAreaView from "@/components/ReusableSafeAreaView";
import calculateTimeAgo from "@/constants/calculateTimeAgo";
import GetCityName from "@/constants/GetArabicCityName";
import { getProductById } from "@/lib/supabaseAPIS/Products";
import { useAuthStore } from "@/stores/useAuthStore";
import { useProductDetailsNStore } from "@/stores/usePradcutN";
import { useEffect, useState } from "react";
import {
  Dimensions,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ProductDetailsPageN() {
  const { user, lang: language } = useAuthStore();
  const insets = useSafeAreaInsets();
  const isGuest = !user || user.isGuest;

  const {
    currentProduct,
    currentOwnerUser,
    productId,
    setCurrentOwnerUser,
    setCurrentProduct,
  } = useProductDetailsNStore();

  console.log(productId);

  useEffect(() => {
    async function loadProduct() {
      useProductDetailsNStore.getState().setLoading(true);
      const { product, error } = await getProductById(productId!);
      useProductDetailsNStore.getState().setLoading(false);

      if (error) {
        useProductDetailsNStore
          .getState()
          .setError(
            typeof error === "object" && error && "message" in error
              ? (error as { message?: string }).message || "Unknown error"
              : "Unknown error"
          );
        return;
      }

      if (product) {
        setCurrentProduct({
          id: product.product_id,
          ...product,
        });
        setCurrentOwnerUser(product.owner);
      }
    }

    if (productId) loadProduct();
  }, [productId]);

  const [screenData, setScreenData] = useState(Dimensions.get("window"));
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const subscription = Dimensions.addEventListener("change", ({ window }) => {
      setScreenData(window);
    });

    const keyboardDidShowListener = Keyboard.addListener(
      "keyboardDidShow",
      () => {
        setKeyboardVisible(true);
      }
    );

    const keyboardDidHideListener = Keyboard.addListener(
      "keyboardDidHide",
      () => {
        setKeyboardVisible(false);
      }
    );

    return () => {
      subscription?.remove();
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  const timeAgo = calculateTimeAgo(currentProduct?.created_at, language);
  const city = GetCityName(currentProduct?.location ?? "", language);

  // Dynamic sizing calculations
  const isSmallDevice = screenData.width < 350;
  const isTablet = screenData.width >= 768;

  // Calculate keyboard offset dynamically
  const keyboardVerticalOffset =
    Platform.OS === "ios" ? insets.top : isSmallDevice ? 10 : 20;

  // Calculate chat input height for proper spacing
  const chatInputHeight =
    Platform.OS === "ios"
      ? (isSmallDevice ? 50 : 60) + insets.bottom
      : isSmallDevice
      ? 40
      : 50;

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: "#FFFFFF",
    },
    contentContainer: {
      flex: 1,
    },
    scrollableContent: {
      paddingHorizontal: isSmallDevice ? 4 : isTablet ? 4 : 4,
      paddingBottom: chatInputHeight + 30, // Minimal extra space for chat input
    },
  });

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      enabled={keyboardVisible}
    >
      <View style={styles.contentContainer}>
        {/* Scrollable content area */}
        <ReusableSafeAreaView
          contentContainerStyle={styles.scrollableContent}
          keyboardShouldPersistTaps="handled"
          dynamicPadding={false} // We handle padding manually for better control
          showsVerticalScrollIndicator={!isSmallDevice}
        >
          <Backbottun tintColor="#FF6E4E" variant="primary" />

          {currentProduct && (
            <UserTopHome
              timeAgo={timeAgo}
              city={city}
              lang={language}
              isOwner={true}
              item={currentProduct as any}
              userId={user?.id || ""}
              isGuest={currentOwnerUser?.isGuest ?? false}
              userDisplayData={
                currentOwnerUser &&
                typeof currentOwnerUser.isLoading === "boolean"
                  ? {
                      fullName: currentOwnerUser.fullName ?? "Unknown",
                      profileImage: currentOwnerUser.profileImage ?? "",
                      isLoading: currentOwnerUser.isLoading ?? false,
                    }
                  : {
                      fullName: currentOwnerUser?.fullName ?? "Unknown",
                      profileImage: currentOwnerUser?.profileImage ?? "",
                      isLoading: currentOwnerUser?.isLoading ?? false,
                    }
              }
            />
          )}

          <ProductDetailsN />
          <ProductMessagingN />
        </ReusableSafeAreaView>

        {/* Fixed ChatInput outside the scrollable area */}
        {!isGuest && <ChatInput language={language} />}
      </View>
    </KeyboardAvoidingView>
  );
}
