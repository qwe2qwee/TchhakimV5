// screens/Create/components/ProductPhotoSection.tsx
import PhotoPicker from "@/components/Create/PhotoPicker";
import { LangType } from "@/types/authTypes";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface ProductPhotoSectionProps {
  lang: LangType;
  descriptionPhotos: string[];
  photoPickerRef: React.RefObject<any>;
  onPhotosChange: (photos: any) => void;
  onClearAllPhotos: () => void;
}

export const ProductPhotoSection: React.FC<ProductPhotoSectionProps> = ({
  lang,
  descriptionPhotos,
  photoPickerRef,
  onPhotosChange,
  onClearAllPhotos,
}) => {
  return (
    <View className="mb-4">
      <PhotoPicker
        language={lang}
        ref={photoPickerRef}
        maxDescriptionPhotos={5}
        folderPrefix="products/"
        onPhotosChange={onPhotosChange}
      />

      {/* Enhanced Manual Image Management Section */}
      {descriptionPhotos.length > 0 && (
        <View className="mb-4 p-4 bg-gray-50 rounded-lg">
          <Text className="text-sm text-gray-600 mb-2">
            {lang === "ar"
              ? `${descriptionPhotos.length} صور إضافية`
              : `${descriptionPhotos.length} additional photos`}
          </Text>
          <TouchableOpacity
            className="mt-2 py-2 px-4 bg-red-100 rounded-lg"
            onPress={onClearAllPhotos}
          >
            <Text className="text-red-600 text-center font-medium">
              {lang === "ar" ? "مسح جميع الصور" : "Clear All Photos"}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};
