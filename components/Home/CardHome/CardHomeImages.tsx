import React from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { getDynamicStyles } from ".";
import { THEME } from "../../../constants";
import { ImageAt } from "../../ui/ImageAt";

interface CardHomeImagesProps {
  mainImage?: string;
  secondaryImage?: string;
  additionalPhotosCount: number;
  onNavigate: () => void;
  loadingDetails: boolean;
  t: {
    loading: string;
    noImage: string;
  };
}
const CardHomeImages: React.FC<CardHomeImagesProps> = ({
  mainImage,
  secondaryImage,
  additionalPhotosCount,
  onNavigate,
  loadingDetails,
  t,
}) => {
  const dynamicStyles = getDynamicStyles();

  return (
    <View
      style={{
        paddingHorizontal: dynamicStyles.imagePadding,
        paddingBottom: dynamicStyles.sectionSpacing,
        overflow: "hidden",
      }}
    >
      <TouchableOpacity
        onPress={onNavigate}
        disabled={loadingDetails}
        activeOpacity={0.8}
        style={{
          overflow: "hidden",
        }}
      >
        {loadingDetails ? (
          <View
            style={{
              height:
                dynamicStyles.imageHeight + dynamicStyles.elementSpacing * 9,
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: THEME.COLORS.background,
            }}
          >
            <ActivityIndicator size="large" color={THEME.COLORS.primary} />
            <Text
              style={{
                color: THEME.COLORS.textLight,
                fontSize: THEME.FONT_SIZE.sm,
                marginTop: THEME.SPACING.md,
              }}
            >
              {t.loading}
            </Text>
          </View>
        ) : (
          <View
            style={{
              flexDirection: "row",
              gap: dynamicStyles.elementSpacing - 3,
              height:
                dynamicStyles.imageHeight + dynamicStyles.elementSpacing * 9,
            }}
          >
            <View style={{ flex: 1 }}>
              {mainImage ? (
                <ImageAt
                  source={{ uri: mainImage }}
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: THEME.BORDER_RADIUS.sm - 2,
                  }}
                  contentFit="cover"
                  transition={300}
                  placeholder={{ blurhash: "L6PZfSi_.AyE_3t7t7R**0o#DgR4" }}
                />
              ) : (
                <View
                  style={{
                    width: "100%",
                    height: "100%",
                    backgroundColor: THEME.COLORS.background,
                    borderRadius: THEME.BORDER_RADIUS.sm - 2,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <View
                    style={{
                      width: 48,
                      height: 48,
                      backgroundColor: THEME.COLORS.border,
                      borderRadius: 24,
                      justifyContent: "center",
                      alignItems: "center",
                      marginBottom: dynamicStyles.elementSpacing,
                    }}
                  >
                    <Text style={{ fontSize: 20 }}>📷</Text>
                  </View>
                  <Text
                    style={{
                      color: THEME.COLORS.textLight,
                      fontSize: THEME.FONT_SIZE.sm,
                      fontWeight: "500",
                    }}
                  >
                    {t.noImage}
                  </Text>
                </View>
              )}
            </View>

            {secondaryImage && (
              <View style={{ flex: 1, position: "relative" }}>
                <ImageAt
                  source={{ uri: secondaryImage }}
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: THEME.BORDER_RADIUS.sm - 2,
                  }}
                  contentFit="cover"
                  transition={300}
                  placeholder={{ blurhash: "L6PZfSi_.AyE_3t7t7R**0o#DgR4" }}
                />

                {additionalPhotosCount > 0 && (
                  <View
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      backgroundColor: "rgba(255, 110, 78, 0.4)",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <View
                      style={{
                        borderRadius: THEME.BORDER_RADIUS.xl,
                        paddingHorizontal: dynamicStyles.badgePadding,
                        paddingVertical: dynamicStyles.statsPadding,
                        minWidth: 40,
                        alignItems: "center",
                      }}
                    >
                      <Text
                        style={{
                          color: THEME.COLORS.white,
                          fontSize: THEME.FONT_SIZE.lg,
                          fontWeight: "bold",
                        }}
                      >
                        {additionalPhotosCount}+
                      </Text>
                    </View>
                  </View>
                )}
              </View>
            )}
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
};

export default CardHomeImages;
