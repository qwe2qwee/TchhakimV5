import AuthSwitchButtons from "@/components/Auth/AuthSwitchButtons";
import SignInForm from "@/components/Auth/SignInForm";
import SignUpForm from "@/components/Auth/SignUpForm";
import { guestModeHelp } from "@/constants/langs/AuthLang";
import { useAuthStore } from "@/stores/useAuthStore";
import React, { useEffect, useState } from "react";
import {
  Dimensions,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  PixelRatio,
  Platform,
  ScrollView,
  Text,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { icons } from "../../constants";

export default function AuthIndex() {
  const [activePage, setActivePage] = useState<"sign-in" | "sign-up">(
    "sign-in"
  );
  const [dimensions, setDimensions] = useState(Dimensions.get("window"));
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  const user = useAuthStore((state) => state.user);
  const lang = useAuthStore((state) => state.lang);

  // Responsive calculations
  const { width: screenWidth, height: screenHeight } = dimensions;
  const isTablet = screenWidth >= 768;
  const isLandscape = screenWidth > screenHeight;
  const pixelRatio = PixelRatio.get();

  // Responsive sizing functions
  const getResponsiveSize = (base: number, tablet: number = base * 1.3) => {
    if (isTablet) return tablet;
    return Math.max(base * Math.min(screenWidth / 375, 1.2), base * 0.8);
  };

  const getResponsiveSpacing = (base: number) => {
    const scaleFactor = Math.min(screenWidth / 375, 1.3);
    return Math.max(base * scaleFactor, base * 0.7);
  };

  // Dynamic values
  const logoSize = getResponsiveSize(80, 100);
  const cardPadding = getResponsiveSpacing(16);
  const horizontalPadding = getResponsiveSpacing(10);
  const logoContainerPadding = getResponsiveSize(16, 20);
  const logoContainerRadius = getResponsiveSize(20, 24);
  const cardRadius = getResponsiveSize(20, 24);

  // Dynamic heights and spacing
  const getLogoMargin = () => {
    if (keyboardVisible && !isTablet) return getResponsiveSpacing(16);
    if (isLandscape && !isTablet) return getResponsiveSpacing(20);
    return getResponsiveSpacing(32);
  };

  const getCardMinHeight = () => {
    if (keyboardVisible) return screenHeight * 0.35;
    if (isLandscape && !isTablet) return screenHeight * 0.55;
    if (isTablet) return screenHeight * 0.4;
    return screenHeight * 0.45;
  };

  const getTopPadding = () => {
    if (keyboardVisible && !isTablet) return getResponsiveSpacing(10);
    if (isLandscape && !isTablet) return getResponsiveSpacing(10);
    return getResponsiveSpacing(20);
  };

  const getCardWidth = () => {
    if (isTablet) {
      return isLandscape ? "70%" : "85%";
    }
    return screenWidth < 350 ? "98%" : "100%";
  };

  // Handle dimension changes
  useEffect(() => {
    const subscription = Dimensions.addEventListener("change", ({ window }) => {
      setDimensions(window);
    });

    return () => subscription?.remove();
  }, []);

  // Keyboard listeners
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      () => setKeyboardVisible(true)
    );

    const keyboardDidHideListener = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => setKeyboardVisible(false)
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  const handlePageSwitch = (page: "sign-in" | "sign-up") => {
    Keyboard.dismiss();
    setActivePage(page);
  };

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  // Calculate keyboard offset
  const getKeyboardOffset = () => {
    if (Platform.OS === "ios") {
      return isTablet ? 0 : 0;
    }
    return isTablet ? 0 : 20;
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F7F7F7" }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
        keyboardVerticalOffset={getKeyboardOffset()}
      >
        <TouchableWithoutFeedback onPress={dismissKeyboard}>
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent:
                keyboardVisible && !isTablet ? "flex-start" : "flex-start",
              paddingHorizontal: horizontalPadding,
              paddingTop: getTopPadding(),
              paddingBottom: keyboardVisible
                ? getResponsiveSpacing(20)
                : getResponsiveSpacing(40),
              alignItems: "center",
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            bounces={true}
            scrollEnabled={true}
            nestedScrollEnabled={true}
          >
            {/* Logo Section */}
            {(!keyboardVisible || isTablet || isLandscape) && (
              <View
                style={{
                  alignItems: "center",
                  marginBottom: getLogoMargin(),
                  width: "100%",
                }}
              >
                <View
                  style={{
                    backgroundColor: "#fff",
                    borderRadius: logoContainerRadius,
                    padding: logoContainerPadding,
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.08,
                    shadowRadius: 12,
                    elevation: 4,
                  }}
                >
                  <Image
                    source={icons.authLogo}
                    resizeMode="contain"
                    style={{
                      width: logoSize,
                      height: logoSize,
                    }}
                  />
                </View>
              </View>
            )}

            {/* Compact Logo for Keyboard Mode */}
            {keyboardVisible && !isTablet && !isLandscape && (
              <View
                style={{
                  alignItems: "center",
                  marginBottom: getResponsiveSpacing(16),
                  width: "100%",
                }}
              >
                <Image
                  source={icons.authLogo}
                  resizeMode="contain"
                  style={{
                    width: getResponsiveSize(50),
                    height: getResponsiveSize(50),
                    opacity: 0.8,
                  }}
                />
              </View>
            )}

            {/* Container for Auth Content */}
            <View
              style={{
                width: getCardWidth(),
                maxWidth: isTablet ? 600 : undefined,
                alignItems: "center",
              }}
            >
              {/* Auth Switch Buttons */}
              <View
                style={{
                  marginBottom: getResponsiveSpacing(24),
                  width: "100%",
                }}
              >
                <AuthSwitchButtons
                  activePage={activePage}
                  onSwitch={handlePageSwitch}
                />
              </View>

              {/* Form Card */}
              <View
                style={{
                  backgroundColor: "#fff",
                  borderRadius: cardRadius,
                  paddingVertical: cardPadding,
                  paddingHorizontal: cardPadding,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.06,
                  shadowRadius: 16,
                  elevation: 3,
                  width: "100%",
                  minHeight: getCardMinHeight(),
                  justifyContent: "center",
                }}
              >
                {activePage === "sign-in" ? <SignInForm /> : <SignUpForm />}
              </View>

              {/* Guest notice banner */}
              {user?.isGuest && (
                <View
                  style={{
                    backgroundColor: "#e6f7ff",
                    padding: cardPadding,
                    borderRadius: getResponsiveSize(12),
                    marginTop: getResponsiveSpacing(20),
                    borderWidth: pixelRatio < 2 ? 1 : 1,
                    borderColor: "#91d5ff",
                    width: "100%",
                  }}
                >
                  <Text
                    style={{
                      textAlign: "center",
                      color: "#0050b3",
                      fontWeight: "500",
                      fontSize: getResponsiveSize(14, 16),
                      lineHeight: getResponsiveSize(20, 22),
                    }}
                  >
                    {guestModeHelp[lang]}
                  </Text>
                </View>
              )}
            </View>

            {/* Dynamic bottom spacing */}
            <View
              style={{
                height: keyboardVisible
                  ? getResponsiveSpacing(30)
                  : getResponsiveSpacing(60),
              }}
            />
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
