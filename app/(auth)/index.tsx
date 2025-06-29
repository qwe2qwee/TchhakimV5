import AuthSwitchButtons from "@/components/Auth/AuthSwitchButtons";
import SignInForm from "@/components/Auth/SignInForm";
import SignUpForm from "@/components/Auth/SignUpForm";
import { useAuthStore } from "@/stores/useAuthStore";
import React, { useState } from "react";
import {
  Dimensions,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { icons } from "../../constants";

const { height } = Dimensions.get("window");

export default function AuthIndex() {
  const [activePage, setActivePage] = useState<"sign-in" | "sign-up">(
    "sign-in"
  );
  const user = useAuthStore((state) => state.user);

  const handlePageSwitch = (page: "sign-in" | "sign-up") => {
    Keyboard.dismiss();
    setActivePage(page);
  };

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  return (
    <>
      <SafeAreaView style={{ flex: 1, backgroundColor: "#F7F7F7" }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
          keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
        >
          <TouchableWithoutFeedback onPress={dismissKeyboard}>
            <ScrollView
              contentContainerStyle={{
                flexGrow: 1,
                justifyContent: "flex-start",
                paddingHorizontal: 10,
                paddingTop: 20,
                paddingBottom: 10,
              }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              bounces={true}
            >
              {/* Logo Section */}
              <View
                style={{
                  alignItems: "center",
                  marginBottom: 32,
                  paddingTop: 20,
                }}
              >
                <View
                  style={{
                    backgroundColor: "#fff",
                    borderRadius: 20,
                    padding: 16,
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
                    style={{ width: 80, height: 80 }}
                  />
                </View>
              </View>

              {/* Auth Switch Buttons */}
              <View
                style={{
                  marginBottom: 24,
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
                  borderRadius: 20,
                  paddingVertical: "2%",
                  paddingHorizontal: "2%",
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.06,
                  shadowRadius: 16,
                  elevation: 3,
                  marginHorizontal: 4,
                  minHeight: height * 0.45,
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
                    padding: 16,
                    borderRadius: 12,
                    marginTop: 20,
                    borderWidth: 1,
                    borderColor: "#91d5ff",
                  }}
                >
                  <Text
                    style={{
                      textAlign: "center",
                      color: "#0050b3",
                      fontWeight: "500",
                    }}
                  >
                    You're currently browsing as a guest. Sign up to access all
                    features.
                  </Text>
                </View>
              )}

              {/* Extra space for keyboard */}
              <View style={{ height: 100 }} />
            </ScrollView>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </>
  );
}
