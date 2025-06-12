import { GuestPrompt } from "@/components/Auth/GuestPrompt";
import { CustomCancelModal } from "@/components/Create/CustomCancelModal";
import CustomPickerV2 from "@/components/Create/CustomPickerV2";
import PhotoPicker from "@/components/Create/PhotoPicker";
import ProductForm from "@/components/Create/ProductForm";
import SafeAreaScrollView from "@/components/ui/SafeAreaScrollView";
import { categoryOptions, chadCities } from "@/constants";
import {
  formLabels,
  translationsProdut,
  validationTranslations,
} from "@/constants/langs/CreateLang";
import { deleteAllFromE2 } from "@/lib/idriveE2Simple";
import { useAuthStore } from "@/stores/useAuthStore";
import { useCreateProductStore } from "@/stores/useCreatePorduct";
import { ProductData } from "@/types";
import React from "react";

import {
  ActivityIndicator,
  Alert,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";

const getTranslations = (lang: string) => {
  return (
    translationsProdut[lang as keyof typeof translationsProdut] ||
    translationsProdut.ar
  );
};

const Create = () => {
  const lang = useAuthStore((state) => state.lang);
  const user = useAuthStore((state) => state.user);
  const isGuest = !user || user.isGuest;

  const {
    name,
    description,
    price,
    mainPhoto,
    descriptionPhotos,
    city,
    category1,
    category2,
    category3,
    setField,
    reset,
  } = useCreateProductStore();

  const [isLoading, setIsLoading] = React.useState(false);
  const [isDeletingImages, setIsDeletingImages] = React.useState(false);
  const [isDirty, setIsDirty] = React.useState(false);
  const [showCancelModal, setShowCancelModal] = React.useState(false);

  // Track initial images to know what to delete on cancel
  const [initialImages, setInitialImages] = React.useState<{
    mainPhoto: string;
    descriptionPhotos: string[];
  }>({ mainPhoto: "", descriptionPhotos: [] });

  const translations = getTranslations(lang);
  const validationTrans =
    validationTranslations[lang as keyof typeof validationTranslations] ||
    validationTranslations.en;
  const photoPickerRef = React.useRef<any>(null);

  // Track if form has been modified
  React.useEffect(() => {
    const hasData =
      name || description || price || mainPhoto || city || category1;
    setIsDirty(!!hasData);
  }, [name, description, price, mainPhoto, city, category1]);

  // Set initial images when component mounts
  React.useEffect(() => {
    setInitialImages({
      mainPhoto: mainPhoto,
      descriptionPhotos: [...descriptionPhotos],
    });
  }, []); // Only run on mount

  // Get category 2 options based on selected category 1
  const getCategory2Options = () => {
    if (!category1) return [];
    return categoryOptions.category2[category1] || [];
  };

  // Get category 3 options based on selected category 2
  const getCategory3Options = () => {
    if (!category2) return [];
    return categoryOptions.category3[category2] || [];
  };

  // Validation function - stops at first error
  const validateRequiredFields = () => {
    if (!name?.trim()) {
      return validationTrans.productName;
    }
    if (!description?.trim()) {
      return validationTrans.description;
    }
    if (!price || isNaN(parseFloat(price)) || parseFloat(price) <= 0) {
      return validationTrans.price;
    }
    if (!mainPhoto) {
      return validationTrans.mainPhoto;
    }
    if (!city) {
      return validationTrans.city;
    }
    if (!category1) {
      return validationTrans.mainCategory;
    }

    return null; // All fields are valid
  };

  const deleteUploadedImages = async () => {
    const imagesToDelete: string[] = [];

    // Check main photo
    if (mainPhoto && mainPhoto !== initialImages.mainPhoto) {
      imagesToDelete.push(mainPhoto);
    }

    // Check description photos
    descriptionPhotos.forEach((photo) => {
      if (!initialImages.descriptionPhotos.includes(photo)) {
        imagesToDelete.push(photo);
      }
    });

    // Delete all images at once using batch delete
    if (imagesToDelete.length > 0) {
      setIsDeletingImages(true);
      try {
        const result = await deleteAllFromE2(imagesToDelete);
        console.log(`Successfully deleted ${result.deleted.length} images`);

        if (result.failed.length > 0) {
          console.warn(
            `Failed to delete ${result.failed.length} images:`,
            result.failed
          );
        }
      } catch (error) {
        console.error("Error deleting images:", error);
      } finally {
        setIsDeletingImages(false);
      }
    }
  };

  // Handle photo changes from PhotoPicker
  const handlePhotosChange = (photoInfo: {
    mainPhoto: string;
    descriptionPhotos: string[];
    totalPhotos: number;
    hasMainPhoto: boolean;
    allPhotos: string[];
    isComplete: boolean;
  }) => {
    setField("mainPhoto", photoInfo.mainPhoto);
    setField("descriptionPhotos", photoInfo.descriptionPhotos);
  };

  const handleSaveProduct = async (formData?: ProductData) => {
    // Validate required fields - stops at first error
    const missingField = validateRequiredFields();

    if (missingField) {
      Toast.show({
        type: "error",
        text1: validationTrans.validationError,
        text2: `${validationTrans.pleaseFillIn}: ${missingField}`,
        visibilityTime: 4000,
      });
      return;
    }

    try {
      setIsLoading(true);

      const completeProductData = {
        ...formData,
        name: name.trim(),
        description: description.trim(),
        price: parseFloat(price),
        mainPhoto,
        descriptionPhotos,
        allPhotos: [mainPhoto, ...descriptionPhotos],
        city,
        category1,
        category2,
        category3,
      };

      // TODO: Add your API call here to save the product
      // await saveProduct(completeProductData);

      Toast.show({
        type: "success",
        text1: "Product saved successfully!",
        text2: "",
      });

      // Reset form and update initial images to current state
      reset();
      setInitialImages({
        mainPhoto: "",
        descriptionPhotos: [],
      });
      setIsDirty(false);
    } catch (error) {
      console.error("Error saving product:", error);
      Alert.alert(
        translations.error || "Error",
        translations.failedToSaveProduct ||
          "Failed to save product. Please try again.",
        [{ text: translations.ok || "OK" }]
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (!isDirty) {
      // No changes made, just go back
      reset();
      return;
    }

    // Show custom modal instead of Alert
    setShowCancelModal(true);
  };

  const handleConfirmCancel = async () => {
    setShowCancelModal(false);
    setIsDeletingImages(true);

    try {
      // Delete uploaded images before resetting
      await deleteUploadedImages();
      Toast.show({
        type: "info",
        text1: "Cancelled successfully!",
        text2: "All changes have been discarded.",
      });
      // Reset form state
      reset();
      setIsDirty(false);
    } catch (error) {
      console.error("Error during cancel:", error);
    } finally {
      setIsDeletingImages(false);
    }
  };

  // Simple field change handler
  const handleFieldChange = (fieldName: string, value: any) => {
    setField(fieldName as any, value);
  };

  if (isGuest) {
    return (
      <GuestPrompt
        messageKey="createProduct"
        icon="add-circle-outline"
        lang={lang}
      />
    );
  }

  return (
    <SafeAreaScrollView>
      <Text
        className={`text-2xl font-bold text-gray-900 mb-6 ${
          lang === "ar" ? "text-right" : "text-left"
        }`}
      >
        {formLabels[lang].title}
      </Text>

      {/* Photo Section */}
      <View className="mb-4">
        <PhotoPicker
          language={lang}
          ref={photoPickerRef}
          maxDescriptionPhotos={5}
          folderPrefix="products/"
          onPhotosChange={handlePhotosChange}
        />
      </View>

      {/* Product Form */}
      <ProductForm
        language={lang as "ar" | "en" | "fr"}
        translations={translations}
        initialData={{ name, description, price }}
        saveButtonColor="#10B981"
        showClearButton={true}
        showCancelButton={false}
        disabled={isLoading}
        onFieldChange={handleFieldChange}
        onSave={handleSaveProduct}
        onCancel={handleCancel}
      />

      <View className="p-4">
        {/* City Picker */}
        <View className="mb-4">
          <CustomPickerV2
            label={formLabels[lang].city}
            items={chadCities}
            value={city}
            onValueChange={(value) => handleFieldChange("city", value)}
            language={lang}
            searchable={true}
            placeholder={formLabels[lang].city}
          />
        </View>

        {/* Main Category */}
        <View className="mb-4">
          <CustomPickerV2
            label={formLabels[lang].category1}
            items={categoryOptions.category1}
            value={category1}
            onValueChange={(value) => {
              handleFieldChange("category1", value);
              setField("category2", null);
              setField("category3", null);
            }}
            language={lang}
            placeholder={formLabels[lang].category1}
          />
        </View>

        {/* Sub Category */}
        {category1 && (
          <View className="mb-4">
            <CustomPickerV2
              label={formLabels[lang].category2}
              items={getCategory2Options()}
              value={category2}
              onValueChange={(value) => {
                setField("category2", value);
                setField("category3", null);
              }}
              language={lang}
              placeholder={formLabels[lang].category2}
            />
          </View>
        )}

        {/* Specific Item */}
        {category2 && getCategory3Options().length > 0 && (
          <View className="mb-4">
            <CustomPickerV2
              label={formLabels[lang].category3}
              items={getCategory3Options()}
              value={category3}
              onValueChange={(value) => setField("category3", value)}
              language={lang}
              placeholder={formLabels[lang].category3}
            />
          </View>
        )}
      </View>

      {/* Action Buttons */}
      <View
        className={`flex-row justify-center mt-6 mb-8 gap-4 px-4 ${
          lang === "ar" ? "flex-row-reverse" : ""
        }`}
      >
        {/* Save Button */}
        <TouchableOpacity
          className={`flex-1 py-4 px-6 rounded-xl flex-row justify-center items-center ${
            isLoading ? "bg-gray-300" : "bg-emerald-500 shadow-lg"
          }`}
          onPress={() => handleSaveProduct()}
          disabled={isLoading || isDeletingImages}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <>
              <ActivityIndicator color="white" size="small" />
              <Text className="text-white font-semibold text-base ml-2">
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
          }`}
          onPress={handleCancel}
          disabled={isLoading || isDeletingImages}
          activeOpacity={0.8}
        >
          {isDeletingImages ? (
            <>
              <ActivityIndicator color="gray" size="small" />
              <Text className="text-gray-500 font-semibold text-base ml-2">
                {"Cleaning up..."}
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

      {/* Form Status Indicator */}
      {isDirty && (
        <View className="px-4 pb-4">
          <Text className="text-center text-sm text-gray-500">
            {translations.unsavedChanges || "You have unsaved changes"}
          </Text>
        </View>
      )}

      {/* Image cleanup indicator */}
      {isDeletingImages && (
        <View className="px-4 pb-4">
          <Text className="text-center text-sm text-orange-600">
            {"Deleting uploaded images..."}
          </Text>
        </View>
      )}

      {/* Custom Cancel Modal */}
      <CustomCancelModal
        visible={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirm={handleConfirmCancel}
        translations={translations}
        lang={lang}
        isDeleting={isDeletingImages}
      />
    </SafeAreaScrollView>
  );
};

export default Create;
