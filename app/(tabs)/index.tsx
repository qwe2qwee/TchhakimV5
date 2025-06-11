import LanguageSwitcher from "@/components/Auth/LanguageSwitcher";
import { useAuthStore } from "@/stores/useAuthStore";
import { StyleSheet, Text, View } from "react-native";
import "../../global.css";

export default function HomeScreen() {
  const signUp = useAuthStore((state) => state.user);

  return (
    <View className="bg-red-600 w-screen h-screen justify-center items-center">
      {/* Language Switcher */}
      <LanguageSwitcher />
      <Text className="text-white text-2xl font-bold">{signUp?.name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  stepContainer: {
    gap: 8,
    marginBottom: 8,
  },
  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: "absolute",
  },
});
