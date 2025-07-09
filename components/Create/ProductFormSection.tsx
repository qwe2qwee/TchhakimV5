// screens/Create/components/ProductFormSection.tsx
import ProductForm from "@/components/Create/ProductForm";
import { useCreateProductStore } from "@/stores/useCreatePorduct";
import { LangType } from "@/types/authTypes";
import React from "react";
import { View } from "react-native";

interface ProductFormSectionProps {
  lang: LangType;
  translations: any;
  isLoading: boolean;
  isDeletingImages: boolean;
  isUploadingImage: boolean;
  onSave: (formData?: any) => void;
  onCancel: () => void;
  onFieldChange: (fieldName: string, value: any) => void;
}

export const ProductFormSection: React.FC<ProductFormSectionProps> = ({
  lang,
  translations,
  isLoading,
  isDeletingImages,
  isUploadingImage,
  onSave,
  onCancel,
  onFieldChange,
}) => {
  const { name, description, price } = useCreateProductStore();

  return (
    <View className="mb-4">
      <ProductForm
        language={lang as "ar" | "en" | "fr"}
        translations={translations}
        initialData={{ name, description, price }}
        saveButtonColor="#10B981"
        showClearButton={true}
        showCancelButton={false}
        disabled={isLoading || isDeletingImages || isUploadingImage}
        onFieldChange={onFieldChange}
        onSave={onSave}
        onCancel={onCancel}
      />
    </View>
  );
};
