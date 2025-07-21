import { useAuthData } from "@/hooks/useAuth";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { translationMain } from "../../constants/langs/AuthLang";

interface AuthSwitchButtonsProps {
  activePage: "sign-in" | "sign-up";
  onSwitch: (page: "sign-in" | "sign-up") => void;
}

const styles = {
  container: {
    flexDirection: "row" as const,
    justifyContent: "center" as const,
    alignItems: "center" as const,
    marginBottom: 32,
    backgroundColor: "#FAFAFA",
    borderRadius: 16,
    padding: 8,
    width: 320,
    alignSelf: "center" as const,
  },
  button: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: "center" as const,
    borderRadius: 12,
    position: "relative" as const,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600" as const,
    letterSpacing: 0.3,
  },
  activeText: {
    color: "#FF6E4E",
  },
  inactiveText: {
    color: "#8E8E93",
  },
  underline: {
    position: "absolute" as const,
    bottom: 8,
    height: 3,
    backgroundColor: "#FF6E4E",
    borderRadius: 2,
    width: 90,
  },
};

export default function AuthSwitchButtons({
  activePage,
  onSwitch,
}: AuthSwitchButtonsProps) {
  const { lang } = useAuthData();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={() => onSwitch("sign-in")}
        style={styles.button}
        activeOpacity={0.7}
      >
        <Text
          style={[
            styles.buttonText,
            activePage === "sign-in" ? styles.activeText : styles.inactiveText,
          ]}
        >
          {translationMain[lang].signIn}
        </Text>
        {activePage === "sign-in" && <View style={styles.underline} />}
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => onSwitch("sign-up")}
        style={styles.button}
        activeOpacity={0.7}
      >
        <Text
          style={[
            styles.buttonText,
            activePage === "sign-up" ? styles.activeText : styles.inactiveText,
          ]}
        >
          {translationMain[lang].signUp}
        </Text>
        {activePage === "sign-up" && <View style={styles.underline} />}
      </TouchableOpacity>
    </View>
  );
}
