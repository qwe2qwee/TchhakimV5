import React, { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { StrengthBarItem } from "./StrengthBarItem";

const STRENGTH_COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e"];
const STRENGTH_LABELS = {
  en: ["Weak", "Fair", "Good", "Strong"],
  ar: ["ضعيف", "متوسط", "جيد", "قوي"],
  fr: ["Faible", "Acceptable", "Bon", "Fort"],
};

interface Props {
  password: string;
  lang?: "en" | "ar" | "fr";
  levels?: number;
  showDetails?: boolean;
  customColors?: string[];
}

export const PasswordStrengthIndicator: React.FC<Props> = ({
  password,
  lang = "en",
  levels = 4,
  customColors,
}) => {
  const labels = STRENGTH_LABELS[lang] ?? STRENGTH_LABELS.en;
  const strength = useMemo(
    () => calculateStrength(password, levels),
    [password, levels]
  );
  const colors = customColors?.slice(0, levels) ?? STRENGTH_COLORS;

  if (password.length === 0) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {lang === "ar"
          ? "قوة كلمة المرور"
          : lang === "fr"
          ? "Force du mot de passe"
          : "Password Strength"}
      </Text>

      <View style={styles.barsContainer}>
        {Array.from({ length: levels }).map((_, index) => (
          <StrengthBarItem
            key={index}
            index={index}
            strength={strength}
            levels={levels}
            color={colors[Math.min(index, colors.length - 1)]}
          />
        ))}
      </View>

      <Text style={[styles.label, { color: colors[strength - 1] }]}>
        {labels[strength - 1]}
      </Text>
    </View>
  );
};

const calculateStrength = (password: string, levels: number): number => {
  if (password.length === 0) return 0;
  const checks = [
    password.length >= 8,
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /\d/.test(password),
    /[@$!%*?&]/.test(password),
  ];
  const passed = checks.filter(Boolean).length;
  return Math.min(Math.ceil((passed / checks.length) * levels), levels);
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  title: {
    color: "#6B7280",
    fontSize: 12,
    marginBottom: 8,
    fontWeight: "500",
  },
  barsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  label: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: "500",
  },
});
