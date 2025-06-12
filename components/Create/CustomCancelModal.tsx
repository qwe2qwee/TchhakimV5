import { modalTranslations } from "@/constants/langs/CreateLang";
import React from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";

import Modal from "react-native-modal";

// Custom Modal Component
export const CustomCancelModal = ({
  visible,
  onClose,
  onConfirm,
  lang,
  isDeleting,
}: {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  lang: "en" | "ar" | "fr";
  isDeleting: boolean;
}) => {
  if (!visible) return null;

  // Alternative usage with dynamic language detection:

  const translations = modalTranslations[lang] || modalTranslations.en;
  return (
    <Modal
      isVisible={visible}
      onBackdropPress={onClose}
      animationIn="fadeIn"
      animationOut="fadeOut"
      animationInTiming={200}
      animationOutTiming={150}
      backdropOpacity={0.1}
    >
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 24,
        }}
      >
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 20,
            padding: 32,
            width: "100%",
            maxWidth: 400,
            shadowColor: "#000",
            shadowOffset: {
              width: 0,
              height: 8,
            },
            shadowOpacity: 0.15,
            shadowRadius: 24,
            elevation: 16,
          }}
        >
          {/* Header */}
          <View style={{ alignItems: "center", marginBottom: 24 }}>
            <View
              style={{
                width: 80,
                height: 80,
                backgroundColor: "#FFE5E0",
                borderRadius: 40,
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 16,
              }}
            >
              <Text style={{ fontSize: 36 }}>⚠️</Text>
            </View>
            <Text
              style={{
                fontSize: 24,
                fontWeight: "700",
                color: "#010035",
                textAlign: lang === "ar" ? "right" : "center",
                marginBottom: 8,
              }}
            >
              {translations.cancel || "Cancel"}
            </Text>
          </View>

          {/* Message */}
          <Text
            style={{
              color: "#707070",
              fontSize: 16,
              lineHeight: 24,
              textAlign: lang === "ar" ? "right" : "center",
              marginBottom: 32,
              fontWeight: "400",
            }}
          >
            {translations.cancelConfirmation ||
              "Are you sure you want to cancel? All changes will be lost."}
          </Text>

          {/* Buttons */}
          <View
            style={{
              flexDirection: lang === "ar" ? "row-reverse" : "row",
              gap: 12,
            }}
          >
            {/* Continue Editing Button */}
            <TouchableOpacity
              style={{
                flex: 1,
                paddingVertical: 16,
                paddingHorizontal: 20,
                backgroundColor: "#FAFAFA",
                borderRadius: 12,
                borderWidth: 1.5,
                borderColor: "#E5E5E5",
                opacity: isDeleting ? 0.6 : 1,
              }}
              onPress={onClose}
              disabled={isDeleting}
              activeOpacity={0.7}
            >
              <Text
                style={{
                  color: "#707070",
                  fontWeight: "600",
                  fontSize: 16,
                  textAlign: "center",
                }}
              >
                {translations.continueEditing || "Continue Editing"}
              </Text>
            </TouchableOpacity>

            {/* Discard Changes Button */}
            <TouchableOpacity
              style={{
                flex: 1,
                paddingVertical: 16,
                paddingHorizontal: 20,
                backgroundColor: isDeleting ? "#FF6E4E80" : "#FF6E4E",
                borderRadius: 12,
                shadowColor: "#FF6E4E",
                shadowOffset: {
                  width: 0,
                  height: 4,
                },
                shadowOpacity: isDeleting ? 0 : 0.3,
                shadowRadius: 8,
                elevation: isDeleting ? 0 : 8,
              }}
              onPress={onConfirm}
              disabled={isDeleting}
              activeOpacity={0.8}
            >
              {isDeleting ? (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <ActivityIndicator color="#FFFFFF" size="small" />
                  <Text
                    style={{
                      color: "#FFFFFF",
                      fontWeight: "600",
                      fontSize: 16,
                      marginLeft: 8,
                    }}
                  >
                    {translations.deleting || "Deleting..."}
                  </Text>
                </View>
              ) : (
                <Text
                  style={{
                    color: "#FFFFFF",
                    fontWeight: "600",
                    fontSize: 16,
                    textAlign: "center",
                  }}
                >
                  {translations.discardChanges || "Discard Changes"}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};
