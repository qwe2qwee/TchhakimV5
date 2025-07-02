import React from "react";
import { Text, View } from "react-native";

interface ProfileStatsProps {
  followers: number;
  following: number;
  rating: number;
  language?: "ar" | "en" | "fr"; // اللغة الحالية (افتراضي: ar)
}

// الترجمات
const translations = {
  ar: {
    followers: "المتابعين",
    following: "يتابع",
    rating: "التقييم",
  },
  en: {
    followers: "Followers",
    following: "Following",
    rating: "Rating",
  },
  fr: {
    followers: "Abonnés",
    following: "Abonnements",
    rating: "Note",
  },
};

const ProfileStats: React.FC<ProfileStatsProps> = ({
  followers,
  following,
  rating,
  language = "ar",
}) => {
  const t = translations[language];

  return (
    <View className="flex-row justify-around mt-6">
      <View className="items-center">
        <Text className="text-xl font-bold text-primary">{followers}</Text>
        <Text className="text-gray-500">{t.followers}</Text>
      </View>
      <View className="items-center">
        <Text className="text-xl font-bold text-primary">{following}</Text>
        <Text className="text-gray-500">{t.following}</Text>
      </View>
      <View className="items-center">
        <Text className="text-xl font-bold text-primary">{rating}</Text>
        <Text className="text-gray-500">{t.rating}</Text>
      </View>
    </View>
  );
};

export default ProfileStats;
