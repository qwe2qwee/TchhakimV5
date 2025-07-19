import React from "react";
import {
  ActivityIndicator,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { formatNumberShort, getDynamicStyles } from ".";
import { icons, THEME } from "../../../constants";

// ✅ أنواع Props
interface CardHomeActionsProps {
  price: number;
  likes: number;
  views: number;
  onChat: () => void;
  onCall: () => void;
  onShare: () => void;
  isOwnerProduct: boolean;
  loadingChat: boolean;
  t: {
    chat: string;
    share: string;
    call: string;
  };
}

const CardHomeActions: React.FC<CardHomeActionsProps> = ({
  price,
  likes,
  views,
  onChat,
  onCall,
  onShare,
  isOwnerProduct,
  loadingChat,
  t,
}) => {
  const dynamicStyles = getDynamicStyles();

  const formatPrice = (price: number): string => {
    if (price >= 1_000_000) {
      return `${(price / 1_000_000).toFixed(1)}M`;
    } else if (price >= 1_000) {
      return `${(price / 1_000).toFixed(1)}K`;
    }
    return price.toString();
  };

  return (
    <View
      style={{
        paddingHorizontal: dynamicStyles.contentPadding,
        paddingBottom: dynamicStyles.bottomPadding,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: dynamicStyles.sectionSpacing,
          flexWrap: "nowrap",
          gap: dynamicStyles.elementSpacing,
        }}
      >
        <View
          style={{
            backgroundColor: THEME.COLORS.primary,
            paddingHorizontal: dynamicStyles.badgePadding,
            paddingVertical: dynamicStyles.statsPaddingP,
            borderRadius: THEME.BORDER_RADIUS.sm,
            minWidth: dynamicStyles.buttonMinWidth,
          }}
        >
          <Text
            style={{
              color: THEME.COLORS.white,
              fontWeight: "bold",
              fontSize: dynamicStyles.titleSize - 2,
              textAlign: "center",
            }}
          >
            <Text style={{ fontSize: THEME.FONT_SIZE.sm, opacity: 0.9 }}>
              XAF{" "}
            </Text>
            {formatPrice(price)}
          </Text>
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: dynamicStyles.elementSpacing,
            flex: 0,
            justifyContent: "flex-end",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: THEME.COLORS.background,
              paddingHorizontal: dynamicStyles.statsPadding,
              paddingVertical: dynamicStyles.statsPadding,
              borderRadius: THEME.BORDER_RADIUS.md,
              borderWidth: 1,
              borderColor: THEME.COLORS.border,
              minWidth: 50,
            }}
          >
            <Image
              source={icons.anE}
              style={{ width: 14, height: 14, marginRight: 4 }}
              resizeMode="contain"
            />
            <Text
              style={{
                color: THEME.COLORS.textLight,
                fontSize: THEME.FONT_SIZE.sm,
                fontWeight: "500",
              }}
            >
              {formatNumberShort(views || 0)}
            </Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: THEME.COLORS.error + "10",
              paddingHorizontal: dynamicStyles.statsPadding,
              paddingVertical: dynamicStyles.statsPadding,
              borderRadius: THEME.BORDER_RADIUS.md,
              borderWidth: 1,
              borderColor: THEME.COLORS.error + "20",
              minWidth: 50,
            }}
          >
            <Text
              style={{
                color: THEME.COLORS.error,
                marginRight: 4,
                fontSize: 12,
              }}
            >
              ♥
            </Text>
            <Text
              style={{
                color: THEME.COLORS.error,
                fontSize: THEME.FONT_SIZE.sm,
                fontWeight: "500",
              }}
            >
              {formatNumberShort(likes || 0)}
            </Text>
          </View>
        </View>
      </View>

      <View
        style={{
          alignItems: "stretch",
          flexDirection: "row",
          gap: dynamicStyles.elementSpacing,
        }}
      >
        {!isOwnerProduct && (
          <TouchableOpacity
            onPress={onChat}
            disabled={loadingChat}
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: THEME.COLORS.success + "10",
              paddingHorizontal: dynamicStyles.buttonPadding,
              paddingVertical: dynamicStyles.buttonPadding - 48,
              borderRadius: THEME.BORDER_RADIUS.sm,
              borderWidth: 1,
              borderColor: THEME.COLORS.success + "20",
              minHeight: 30,
            }}
          >
            <Image
              source={icons.chatH}
              style={{ width: 16, height: 16, marginRight: 6 }}
              resizeMode="contain"
            />
            <Text
              style={{
                color: THEME.COLORS.success,
                fontSize: THEME.FONT_SIZE.sm,
                fontWeight: "600",
              }}
            >
              {t.chat}
            </Text>
            {loadingChat && (
              <ActivityIndicator
                size="small"
                color={THEME.COLORS.success}
                style={{ marginLeft: 6 }}
              />
            )}
          </TouchableOpacity>
        )}

        <TouchableOpacity
          onPress={onShare}
          style={{
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#3B82F6" + "10",
            paddingHorizontal: dynamicStyles.buttonPadding,
            paddingVertical: dynamicStyles.buttonPadding,
            borderRadius: THEME.BORDER_RADIUS.sm,
            borderWidth: 1,
            borderColor: "#3B82F6" + "20",
            minHeight: 30,
          }}
        >
          <Image
            source={icons.shareH}
            style={{ width: 16, height: 16, marginRight: 6 }}
            resizeMode="contain"
          />
          <Text
            style={{
              color: "#3B82F6",
              fontSize: THEME.FONT_SIZE.sm,
              fontWeight: "600",
            }}
          >
            {t.share}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onCall}
          style={{
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: THEME.COLORS.secondary + "10",
            paddingHorizontal: dynamicStyles.buttonPadding,
            paddingVertical: dynamicStyles.buttonPadding,
            borderRadius: THEME.BORDER_RADIUS.sm,
            borderWidth: 1,
            borderColor: THEME.COLORS.secondary + "20",
            minHeight: 30,
          }}
        >
          <Image
            source={icons.callH}
            style={{ width: 16, height: 16, marginRight: 6 }}
            resizeMode="contain"
          />
          <Text
            style={{
              color: THEME.COLORS.secondary,
              fontSize: THEME.FONT_SIZE.sm,
              fontWeight: "600",
            }}
          >
            {t.call}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default CardHomeActions;
