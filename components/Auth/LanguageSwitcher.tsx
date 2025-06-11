import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { useAuthStore } from "../../stores/useAuthStore";

const LANGS = [
  { code: "ar", label: "العربية" },
  { code: "en", label: "English" },
  { code: "fr", label: "Français" },
];

export default function LanguageSwitcher() {
  const lang = useAuthStore((state) => state.lang);
  const setLang = useAuthStore((state) => state.setLang);

  return (
    <View
      style={{
        flexDirection: "row",
        marginTop: 32,
        marginBottom: 12,
        alignItems: "center",
      }}
    >
      {LANGS.map((l) => (
        <TouchableOpacity
          key={l.code}
          onPress={() => setLang(l.code as "ar" | "en" | "fr")}
          style={{
            backgroundColor: lang === l.code ? "#fff" : "#FF6E4E",
            paddingVertical: 8,
            paddingHorizontal: 16,
            borderRadius: 8,
            marginHorizontal: 4,
            borderWidth: lang === l.code ? 2 : 0,
            borderColor: "#FF6E4E",
          }}
        >
          <Text
            style={{
              color: lang === l.code ? "#FF6E4E" : "#fff",
              fontWeight: "bold",
            }}
          >
            {l.label}
          </Text>
        </TouchableOpacity>
      ))}
      <Text
        style={{
          marginLeft: 12,
          color: "#FF6E4E",
          fontWeight: "bold",
          fontSize: 16,
        }}
      >
        {lang.toUpperCase()}
      </Text>
    </View>
  );
}
