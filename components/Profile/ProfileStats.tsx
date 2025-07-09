import { translationsProfile } from "@/constants/langs/ProfileLang";
import React from "react";
import { Text, View } from "react-native";

interface ProfileStatsProps {
  followers: number;
  following: number;
  rating: number;
  language?: "ar" | "en" | "fr"; // اللغة الحالية (افتراضي: ar)
}

const ProfileStats: React.FC<ProfileStatsProps> = ({
  followers,
  following,
  rating,
  language = "ar",
}) => {
  // دالة تنسيق الأرقام حسب اللغة
  const formatNumber = (num: number) => num.toLocaleString("en");

  const t = translationsProfile[language] || translationsProfile["ar"];

  return (
    <View className="flex-row justify-around mt-6">
      <View className="items-center">
        <Text className="text-xl font-bold text-primary">
          {formatNumber(followers)}
        </Text>
        <Text className="text-gray-500">{t.followers}</Text>
      </View>
      <View className="items-center">
        <Text className="text-xl font-bold text-primary">
          {formatNumber(following)}
        </Text>
        <Text className="text-gray-500">{t.following}</Text>
      </View>
      <View className="items-center">
        <Text className="text-xl font-bold text-primary">
          {formatNumber(rating)}
        </Text>
        <Text className="text-gray-500">{t.rating}</Text>
      </View>
    </View>
  );
};

export default ProfileStats;
