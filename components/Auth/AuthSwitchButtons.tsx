import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { translationMain } from "../../constants/langs/AuthLang";
import { useAuthStore } from "../../stores/useAuthStore";

interface AuthSwitchButtonsProps {
  activePage: "sign-in" | "sign-up";
  onSwitch: (page: "sign-in" | "sign-up") => void;
}

export default function AuthSwitchButtons({
  activePage,
  onSwitch,
}: AuthSwitchButtonsProps) {
  const lang = useAuthStore((state) => state.lang);
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        marginHorizontal: 0,
        marginBottom: 24,
        borderRadius: 24,
        backgroundColor: "#F5F5F5",
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 8,
        width: 320,
        alignSelf: "center",
      }}
    >
      <TouchableOpacity
        onPress={() => onSwitch("sign-in")}
        style={{
          flex: 1,
          backgroundColor: activePage === "sign-in" ? "#FF6E4E" : "transparent",
          borderRadius: 20,
          paddingVertical: 12,
          alignItems: "center",
          marginRight: 4,
        }}
        activeOpacity={0.85}
      >
        <Text
          style={{
            color: activePage === "sign-in" ? "#fff" : "#FF6E4E",
            fontWeight: "bold",
            fontSize: 16,
            letterSpacing: 0.5,
          }}
        >
          {translationMain[lang].signIn}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => onSwitch("sign-up")}
        style={{
          flex: 1,
          backgroundColor: activePage === "sign-up" ? "#FF6E4E" : "transparent",
          borderRadius: 20,
          paddingVertical: 12,
          alignItems: "center",
          marginLeft: 4,
        }}
        activeOpacity={0.85}
      >
        <Text
          style={{
            color: activePage === "sign-up" ? "#fff" : "#FF6E4E",
            fontWeight: "bold",
            fontSize: 16,
            letterSpacing: 0.5,
          }}
        >
          {translationMain[lang].signUp}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
