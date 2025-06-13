import Sidebar from "@/components/Home/Sidebar";
import { useAuthStore } from "@/stores/useAuthStore";
import { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import "../../global.css";

export default function HomeScreen() {
  const signUp = useAuthStore((state) => state.user);

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const user = useAuthStore((state) => state.user);
  const isGuest = !user || user.isGuest;

  return (
    <View className="bg-red-600 w-screen h-screen justify-center items-center">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        isGuest={isGuest}
      />
      {/* Header with menu button */}
      <View
        style={{
          height: 56,
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: "#f5f5f5",
        }}
      >
        <TouchableOpacity
          onPress={() => setSidebarOpen(true)}
          style={{ padding: 16 }}
        >
          <Text style={{ fontSize: 24 }}>☰</Text>
        </TouchableOpacity>
        <Text style={{ fontSize: 20, fontWeight: "bold" }}>My App</Text>
      </View>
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
