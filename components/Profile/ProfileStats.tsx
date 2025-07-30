import { translationsProfile } from "@/constants/langs/ProfileLang";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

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
  const formatNumber = (num: number) => num.toLocaleString("en");
  const t = translationsProfile[language] || translationsProfile["ar"];

  return (
    <View style={styles.container}>
      <View style={styles.statItem}>
        <Text style={styles.statValue}>{formatNumber(followers)}</Text>
        <Text style={styles.statLabel}>{t.followers}</Text>
      </View>
      <View style={styles.statItem}>
        <Text style={styles.statValue}>{formatNumber(following)}</Text>
        <Text style={styles.statLabel}>{t.following}</Text>
      </View>
      <View style={styles.statItem}>
        <Text style={styles.statValue}>{formatNumber(rating)}</Text>
        <Text style={styles.statLabel}>{t.rating}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 12,
  },
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FF6E4E", // يعادل text-primary
  },
  statLabel: {
    color: "#6b7280", // يعادل text-gray-500
  },
});

export default ProfileStats;
