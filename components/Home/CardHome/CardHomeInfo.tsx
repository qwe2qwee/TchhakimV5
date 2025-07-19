import React from "react";
import { Text, View } from "react-native";
import { getDynamicStyles } from ".";
import { THEME } from "../../../constants";

// ✅ نوع اللغة والـ props
type SupportedLang = "ar" | "en" | "fr";

interface CardHomeInfoProps {
  title: string;
  description?: string;
  categoryId?: string;
  language: SupportedLang;
  t: {
    loading: string;
    noImage: string;
    share: string;
    chat: string;
    call: string;
    chatError: string;
    callError: string;
    productDetailsError: string;
  };
}

const CardHomeInfo: React.FC<CardHomeInfoProps> = ({
  title,
  description,
  language,
  t,
  categoryId,
}) => {
  const dynamicStyles = getDynamicStyles();

  // دالة لفحص إذا النص يحتوي حروف عربية (RTL)
  const isRTLText = (text: string) => {
    const arabicPattern = /[\u0600-\u06FF]/;
    return arabicPattern.test(text);
  };

  // تحديد اتجاه النص لكل من العنوان والوصف بناءً على محتوى النص
  const titleAlign: "left" | "right" = isRTLText(title) ? "right" : "left";
  const descriptionAlign: "left" | "right" =
    description && isRTLText(description) ? "right" : "left";

  const titleStyle = {
    fontSize: dynamicStyles.titleSize + 2,
    fontWeight: "700" as const,
    color: THEME.COLORS.primary,
    marginBottom: dynamicStyles.elementSpacing + 4,
    lineHeight: dynamicStyles.titleSize * 1.3,
    textAlign: titleAlign,
  };

  const descriptionStyle = {
    fontSize: dynamicStyles.descriptionSize + 1,
    color: THEME.COLORS.textLight,
    lineHeight: dynamicStyles.descriptionSize * 1.4,
    marginBottom: dynamicStyles.elementSpacing + 4,
    textAlign: descriptionAlign,
  };

  return (
    <View
      style={{
        paddingHorizontal: dynamicStyles.contentPadding,
        paddingBottom: dynamicStyles.elementSpacing,
        paddingTop: dynamicStyles.elementSpacing,
      }}
    >
      <Text style={titleStyle} numberOfLines={2}>
        {title}
      </Text>

      {description && (
        <Text style={descriptionStyle} numberOfLines={1}>
          {description}
        </Text>
      )}

      {false && (
        <View
          style={{
            alignSelf: "flex-start",
            backgroundColor: THEME.COLORS.accent + "20",
            paddingHorizontal: dynamicStyles.badgePadding,
            paddingVertical: dynamicStyles.statsPadding,
            borderRadius: THEME.BORDER_RADIUS.lg,
            marginBottom: dynamicStyles.elementSpacing,
          }}
        >
          {/* <Text
            style={{
              fontSize: THEME.FONT_SIZE.sm,
              color: THEME.COLORS.primary,
              fontWeight: "600",
              textAlign: "center",
            }}
          >
            {getCategoryLabelFromUUID(categoryId, language)}
          </Text> */}
        </View>
      )}
    </View>
  );
};

export default CardHomeInfo;
