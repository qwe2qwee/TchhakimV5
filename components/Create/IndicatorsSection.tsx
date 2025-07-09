import { translationsProdut } from "@/constants/langs/CreateLang";
import type { IndicatorsProps } from "@/types/create";
import React from "react";
import { Text, View } from "react-native";

export const IndicatorsSection: React.FC<IndicatorsProps> = ({
  lang,
  isDirty,
  mainPhoto,
  descriptionPhotos,
  isDeletingImages,
}) => {
  return (
    <View>
      {/* Form Status Indicator */}
      {isDirty && (
        <View className="px-4 pb-4">
          <Text className="text-center text-sm text-amber-600 font-medium">
            {translationsProdut[lang].unsavedChanges ||
              "You have unsaved changes"}
          </Text>
        </View>
      )}

      {/* Main Photo Status */}
      {mainPhoto && (
        <View className="px-4 pb-2">
          <Text className="text-center text-sm text-green-600">
            {translationsProdut[lang].mainPhotoUploaded ||
              "Main photo uploaded"}
          </Text>
        </View>
      )}

      {/* Additional Photos Status */}
      {descriptionPhotos.length > 0 && (
        <View className="px-4 pb-2">
          <Text className="text-center text-sm text-blue-600">
            {`${descriptionPhotos.length} ${
              translationsProdut[lang].additionalPhotos || "additional photos"
            }`}
          </Text>
        </View>
      )}

      {/* Image cleanup indicator */}
      {isDeletingImages && (
        <View className="px-4 pb-4">
          <Text className="text-center text-sm text-orange-600">
            {translationsProdut[lang].delete || "Deleting uploaded images..."}
          </Text>
        </View>
      )}
    </View>
  );
};
