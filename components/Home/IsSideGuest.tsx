import { translationIsSideGuest } from "@/constants/langs/HomeLang";
import { useAuthStore } from "@/stores/useAuthStore";
import { SidebarProps } from "@/types/home";
import { router } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

const IsSideGuest = ({ onClose, open }: SidebarProps) => {
  const lang = useAuthStore((state) => state.lang);

  const t = translationIsSideGuest[lang];

  return (
    <>
      {/* Overlay */}
      <TouchableOpacity
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0, 0, 0, 0.5)",
          zIndex: 99,
        }}
        onPress={onClose}
        activeOpacity={1}
      />

      {/* Sidebar */}
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: 320,
          backgroundColor: "#FFFFFF",
          elevation: 12,
          shadowColor: "#000",
          shadowOffset: { width: 2, height: 0 },
          shadowOpacity: 0.25,
          shadowRadius: 8,
          paddingBottom: 95,
          zIndex: 100,
        }}
      >
        {/* Header */}
        <View
          style={{
            backgroundColor: "#FF6E4E",
            paddingTop: 50,
            paddingBottom: 20,
            paddingHorizontal: 20,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 8,
            }}
          >
            <Text
              style={{
                fontSize: 22,
                fontWeight: "700",
                color: "#ffffff",
              }}
            >
              {t.messages}
            </Text>
            <TouchableOpacity
              onPress={onClose}
              style={{
                padding: 10,
                borderRadius: 80,
                backgroundColor: "rgba(255, 255, 255, 0.2)",
              }}
            >
              <Text
                style={{ color: "#ffffff", fontSize: 16, fontWeight: "600" }}
              >
                ✕
              </Text>
            </TouchableOpacity>
          </View>
          <Text
            style={{
              fontSize: 14,
              color: "rgba(255, 255, 255, 0.8)",
              fontWeight: "400",
            }}
          >
            {t.please_login}
          </Text>
        </View>

        {/* Login Required Content */}
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            paddingHorizontal: 40,
          }}
        >
          <View
            style={{
              backgroundColor: "#f9f9f9",
              padding: 32,
              borderRadius: 16,
              alignItems: "center",
              width: "100%",
            }}
          >
            <Text
              style={{
                fontSize: 48,
                marginBottom: 16,
              }}
            >
              🔒
            </Text>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "600",
                color: "#010035",
                textAlign: "center",
                marginBottom: 8,
              }}
            >
              {t.login_required}
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: "#707070",
                textAlign: "center",
                marginBottom: 24,
                lineHeight: 20,
              }}
            >
              {t.login_prompt}
            </Text>
            <TouchableOpacity
              style={{
                backgroundColor: "#FF6E4E",
                paddingHorizontal: 24,
                paddingVertical: 12,
                borderRadius: 8,
                width: "100%",
              }}
              onPress={() => {
                // Navigate to login screen - adjust the route as needed
                router.push("/(auth)");
                onClose();
              }}
            >
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: 16,
                  fontWeight: "600",
                  textAlign: "center",
                }}
              >
                {t.login_now}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </>
  );
};

export default IsSideGuest;
