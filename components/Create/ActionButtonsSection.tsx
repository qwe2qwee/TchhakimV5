import { LangType } from "@/types/authTypes";
import React from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";

interface ActionButtonsSectionProps {
  lang: LangType;
  translations: any;
  isLoading: boolean;
  isDeletingImages: boolean;
  isUploadingImage: boolean;
  onSave: () => void;
  onCancel: () => void;
}

export const ActionButtonsSection: React.FC<ActionButtonsSectionProps> = ({
  lang,
  translations,
  isLoading,
  isDeletingImages,
  isUploadingImage,
  onSave,
  onCancel,
}) => {
  return (
    <View
      className={`flex-row justify-center mt-6 mb-8 gap-4 px-4 ${
        lang === "ar" ? "flex-row-reverse" : ""
      }`}
    >
      {/* Save Button */}
      <TouchableOpacity
        className={`flex-1 py-4 px-6 rounded-xl flex-row justify-center items-center ${
          isLoading ? "bg-gray-300" : "bg-emerald-500 shadow-lg"
        } ${lang === "ar" ? "flex-row-reverse" : "flex-row"}`}
        onPress={onSave}
        disabled={isLoading || isDeletingImages || isUploadingImage}
        activeOpacity={0.8}
      >
        {isLoading ? (
          <>
            <ActivityIndicator color="white" size="small" />
            <Text className="text-white font-semibold text-base mx-2">
              {translations.saving || "Saving..."}
            </Text>
          </>
        ) : (
          <Text className="text-white font-semibold text-base">
            {translations.save || "Save Product"}
          </Text>
        )}
      </TouchableOpacity>

      {/* Cancel Button */}
      <TouchableOpacity
        className={`flex-1 py-4 px-6 rounded-xl flex-row justify-center items-center ${
          isDeletingImages
            ? "bg-gray-200 border border-gray-200"
            : "bg-gray-100 border border-gray-300"
        } ${lang === "ar" ? "flex-row-reverse" : "flex-row"}`}
        onPress={onCancel}
        disabled={isLoading || isDeletingImages || isUploadingImage}
        activeOpacity={0.8}
      >
        {isDeletingImages ? (
          <>
            <ActivityIndicator color="gray" size="small" />
            <Text className="text-gray-500 font-semibold text-base mx-2">
              {translations.cleaningUp || "Cleaning up..."}
            </Text>
          </>
        ) : (
          <Text
            className={`font-semibold text-base ${
              isLoading ? "text-gray-400" : "text-gray-700"
            }`}
          >
            {translations.cancel || "Cancel"}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
};
