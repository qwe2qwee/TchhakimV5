import LanguageSwitcher from "@/components/Auth/LanguageSwitcher";
import { getTotalViewsByUser } from "@/lib/supabaseAPIS/Products";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Alert, Text, TouchableOpacity, View } from "react-native";
import { GuestPrompt } from "../../components/Auth/GuestPrompt";
import { useAuthStore } from "../../stores/useAuthStore";

const Profile = () => {
  const user = useAuthStore((state) => state.user);
  const isGuest = !user || user.isGuest;
  const lang = useAuthStore((state) => state.lang);
  const [veiws, setveiws] = useState(0);
  const router = useRouter();
  const zustandSignOut = useAuthStore((state) => state.signOut);
  const loading = useAuthStore((state) => state.isLoading);

  useEffect(() => {
    if (!isGuest) {
      getTotalViewsByUser(user.id, isGuest).then(setveiws);
    }
  }, []);

  const handleLogout = async () => {
    try {
      const result = await zustandSignOut();
      if (result.success && !loading) {
      }
    } catch (error) {
      Alert.alert("Logout failed", "Please try again.");
    }
  };
  if (isGuest) {
    return (
      <GuestPrompt
        messageKey="viewProfile"
        icon="person-circle-outline"
        lang={lang}
      />
    );
  }

  return (
    <View className="bg-bgcolor flex-1 justify-center items-center">
      {/* Regular user profile content here */}
      <TouchableOpacity
        onPress={handleLogout}
        style={{
          backgroundColor: "#FF6E4E",
          paddingVertical: 14,
          paddingHorizontal: 32,
          borderRadius: 12,
          marginTop: 32,
        }}
      >
        <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 18 }}>
          Log Out
        </Text>
      </TouchableOpacity>
      {/* Language Switcher */}
      <Text>my views: {veiws}</Text>
      <LanguageSwitcher />
    </View>
  );
};

export default Profile;
