import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Translation strings for supported locales
export const translations = {
  en: {
    defaultTitle: "Sign in to start planning your next trip",
    defaultSubtitle:
      "Save your favorite products, experiences, and places to plan your next trip",
    messageHosts: "Sign in to message hosts and start a conversation",
    viewProfile: "Sign in to access and manage your profile",
    viewProducts: "Sign in to view and manage your wishlists",
    signIn: "Sign In",
    signUp: "Sign Up",
    createProduct: "Sign in to create and manage your products",
  },
  ar: {
    defaultTitle: "تسجيل الدخول لبدء تخطيط رحلتك القادمة",
    defaultSubtitle:
      "احتفظ بمنتجاتك وتجاربك وأماكنك المفضلة للتخطيط لرحلتك القادمة",
    messageHosts: "تسجيل الدخول لمراسلة المضيفين وبدء محادثة",
    viewProfile: "تسجيل الدخول للوصول إلى ملفك الشخصي وإدارته",
    viewProducts: "تسجيل الدخول لعرض قوائم الأمنيات الخاصة بك وإدارتها",
    signIn: "تسجيل الدخول",
    signUp: "التسجيل",
    createProduct: "سجّل الدخول لإنشاء وإدارة منتجاتك",
  },
  fr: {
    defaultTitle: "Connectez-vous pour planifier votre prochain voyage",
    defaultSubtitle:
      "Enregistrez vos produits, expériences et lieux préférés pour planifier votre prochain voyage",
    messageHosts:
      "Connectez-vous pour envoyer un message aux hôtes et démarrer une conversation",
    viewProfile: "Connectez-vous pour accéder à votre profil et le gérer",
    viewProducts: "Connectez-vous pour voir et gérer vos listes de souhaits",
    signIn: "Se Connecter",
    signUp: "S'inscrire",
    createProduct: "Connectez-vous pour créer et gérer vos produits",
  },
};

interface GuestPromptProps {
  messageKey?: keyof (typeof translations)["en"];
  icon?: keyof typeof Ionicons.glyphMap;
  lang?: string;
}

export const GuestPrompt = ({
  messageKey = "defaultTitle",
  icon = "lock-closed-outline",
  lang = "en",
}: GuestPromptProps) => {
  const router = useRouter();

  // Determine locale and text direction
  const code = lang.split("-")[0];
  const locale = Object.keys(translations).includes(code)
    ? (code as keyof typeof translations)
    : "en";
  const isRTL = locale === "ar";

  const strings = translations[locale];
  const title = strings[messageKey];
  const subtitle = strings.defaultSubtitle;

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView
        className=" bg-white"
        contentContainerStyle={{
          flexGrow: 1,
          alignItems: isRTL ? "flex-end" : "flex-start",
          paddingHorizontal: 24,
          paddingTop: 24,
          paddingBottom: 40,
        }}
        bounces={false}
      >
        {/* Icon and Titles */}
        <View
          style={{
            marginBottom: 32,
          }}
          className={` w-11/12 justify-center ${
            isRTL ? "items-end" : "items-start"
          }`}
        >
          <View className="w-20 h-20 rounded-full bg-[#F7F7F7] items-center justify-center mb-6 ">
            <Ionicons name={icon} size={32} color="#222222" />
          </View>
          <Text
            style={{
              textAlign: isRTL ? "right" : "left",
              fontSize: 24,
              lineHeight: 32,
              marginBottom: 8,
              color: "#222222",
              fontFamily: "sans-arabic-semibold",
              maxWidth: 280,
            }}
            numberOfLines={1}
          >
            {title}
          </Text>
          <Text
            style={{
              textAlign: isRTL ? "right" : "left",
              fontSize: 15,
              lineHeight: 20,
              color: "#717171",
              fontFamily: "sans-arabic-regular",
              maxWidth: 280,
            }}
            numberOfLines={2}
          >
            {subtitle}
          </Text>
        </View>

        {/* Sign In Button */}

        <TouchableOpacity
          style={{
            backgroundColor: "#FF6E4E",
            height: 48,
            borderRadius: 8,
            alignItems: "center",
            justifyContent: "center",
            alignSelf: isRTL ? "flex-end" : "flex-start",
            width: 160,
            marginBottom: 24,
          }}
          onPress={() =>
            router.push({
              pathname: "/(auth)",
              params: { page: "sign-in" },
            })
          }
        >
          <Text
            style={{
              color: "#FFFFFF",
              fontSize: 16,
              fontFamily: "sans-arabic-semibold",
            }}
          >
            {strings.signIn}
          </Text>
        </TouchableOpacity>

        {/* Terms and Privacy */}

        {/* <View style={{ flexDirection: isRTL ? "row-reverse" : "row" }}>
          <TouchableOpacity>
            <Text
              style={{
                textDecorationLine: "underline",
                fontSize: 14,
                fontFamily: "sans-arabic-regular",
                color: "#222222",
                marginHorizontal: 4,
              }}
            >
              Terms of Service
            </Text>
          </TouchableOpacity>
          <Text
            style={{
              fontSize: 14,
              fontFamily: "sans-arabic-regular",
              color: "#717171",
            }}
          >
            •
          </Text>
          <TouchableOpacity>
            <Text
              style={{
                textDecorationLine: "underline",
                fontSize: 14,
                fontFamily: "sans-arabic-regular",
                color: "#222222",
                marginHorizontal: 4,
              }}
            >
              Privacy Policy
            </Text>
          </TouchableOpacity>
        </View> */}
      </ScrollView>
    </SafeAreaView>
  );
};
