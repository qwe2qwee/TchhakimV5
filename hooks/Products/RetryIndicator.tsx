import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

interface RetryIndicatorProps {
  retryCount: number;
  maxRetries: number;
  retryText?: string;
  color?: string;
}

export const RetryIndicator: React.FC<RetryIndicatorProps> = ({
  retryCount,
  maxRetries,
  retryText,
  color = "#FF6E4E",
}) => {
  if (retryCount <= 0) return null;

  return (
    <View style={styles.container}>
      <ActivityIndicator size="small" color={color} />
      <Text style={styles.text}>
        {retryText || `جاري إعادة المحاولة... (${retryCount}/${maxRetries})`}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: "center",
  },
  text: {
    marginTop: 10,
    color: "#666",
    fontSize: 14,
  },
});
