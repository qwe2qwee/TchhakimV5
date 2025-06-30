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
import { getCurrentUser } from "@/lib/supabaseAPIS/Auth";
import { createProduct } from "@/lib/supabaseAPIS/Products";
import { useAuthStore } from "@/stores/useAuthStore";
import { useCreateProductStore } from "@/stores/useCreatePorduct";
import { ProductData } from "@/types";
import { useFocusEffect } from "@react-navigation/native";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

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

interface ProductPayload {
  title: string;
  description: string;
  price: number;
  is_negotiable: boolean;
  condition: "new";
  main_category_id: string;
  sub_category_id?: string;
  sub_sub_category_id?: string;
  location: string;
  images: string[];
  tag_ids: string[];
}

const Create = ({ navigation }: any) => {
  const lang = useAuthStore((state) => state.lang);
  const user = useAuthStore((state) => state.user);
  const isGuest = !user || user.isGuest;

  // Use the enhanced store with image methods
  const {
    name,
    description,
    price,
    mainPhoto,
    descriptionPhotos,
    city,
    isUploadingImage,
    category1,
    category2,
    category3,
    setField,
    reset,
    handlePhotosChange,
    addDescriptionPhoto,
    removeDescriptionPhoto,
    getAllPhotos,
    clearAllImages,
  } = useCreateProductStore();

  const [isLoading, setIsLoading] = useState(false);
  const [isDeletingImages, setIsDeletingImages] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  // Track initial images to know what to delete on cancel
  const [initialImages, setInitialImages] = useState<{
    mainPhoto: string;
    descriptionPhotos: string[];
  }>({ mainPhoto: "", descriptionPhotos: [] });

  const translations = useMemo(() => getTranslations(lang), [lang]);
  const validationTrans = useMemo(
    () =>
      validationTranslations[lang as keyof typeof validationTranslations] ||
      validationTranslations.en,
    [lang]
  );

  const photoPickerRef = useRef<any>(null);

  // Enhanced dirty state tracking - includes all relevant fields
  useEffect(() => {
    setIsDirty(
      !!(
        name ||
        description ||
        price ||
        mainPhoto ||
        city ||
        category1 ||
        category2 ||
        descriptionPhotos.length
      )
    );
  }, [
    name,
    description,
    price,
    mainPhoto,
    city,
    category1,
    category2,
    descriptionPhotos,
  ]);

  // Use useFocusEffect instead of useEffect for better navigation handling
  useFocusEffect(
    useCallback(() => {
      setInitialImages({
        mainPhoto,
        descriptionPhotos: [...descriptionPhotos],
      });
    }, [mainPhoto, descriptionPhotos])
  );

  // Memoized category options
  const category2Options = useMemo(() => {
    return category1 ? categoryOptions.category2[category1] || [] : [];
  }, [category1]);

  const category3Options = useMemo(() => {
    return category2 ? categoryOptions.category3[category2] || [] : [];
  }, [category2]);

  // Memoized photo data to avoid unnecessary re-renders
  const allPhotos = useMemo(
    () => getAllPhotos(),
    [getAllPhotos, mainPhoto, descriptionPhotos]
  );

  // Validation function - stops at first error
  const validateRequiredFields = useCallback(() => {
    if (!name?.trim()) return validationTrans.productName;
    if (!description?.trim()) return validationTrans.description;
    if (!price || isNaN(parseFloat(price)) || parseFloat(price) <= 0)
      return validationTrans.price;
    if (!mainPhoto) return validationTrans.mainPhoto;
    if (!city) return validationTrans.city;
    if (!category1) return validationTrans.mainCategory;
    return null; // All fields are valid
  }, [name, description, price, mainPhoto, city, category1, validationTrans]);

  // Helper function to build product payload
  const buildProductPayload = useCallback(
    (): ProductPayload => ({
      title: name.trim(),
      description: description.trim(),
      price: parseFloat(price),
      is_negotiable: false,
      condition: "new" as const,
      main_category_id: category1 as string,
      sub_category_id: category2 ? (category2 as string) : undefined,
      sub_sub_category_id: category3 ? (category3 as string) : undefined,
      location: city as string,
      images: allPhotos,
      tag_ids: [],
    }),
    [name, description, price, category1, category2, category3, city, allPhotos]
  );

  // Optimized image deletion with Set for O(1) lookups
  const deleteUploadedImages = useCallback(async () => {
    const initialSet = new Set(initialImages.descriptionPhotos);
    const imagesToDelete: string[] = [];

    if (mainPhoto && mainPhoto !== initialImages.mainPhoto) {
      imagesToDelete.push(mainPhoto);
    }

    for (const photo of descriptionPhotos) {
      if (!initialSet.has(photo)) {
        imagesToDelete.push(photo);
      }
    }

    if (imagesToDelete.length > 0) {
      setIsDeletingImages(true);
      try {
        await deleteAllFromE2(imagesToDelete);
      } catch (error) {
        console.error("Error deleting images:", error);
      } finally {
        setIsDeletingImages(false);
      }
    }
  }, [mainPhoto, descriptionPhotos, initialImages]);

  const handleSaveProduct = useCallback(
    async (formData?: ProductData) => {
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
        const { user: currentUser, error: userError } = await getCurrentUser();

        if (userError || !currentUser) {
          Toast.show({
            type: "error",
            text1: translations.error || "Error",
            text2:
              translations.pleaseLoginFirst ||
              "Please login first to create a product",
            visibilityTime: 4000,
          });
          return;
        }

        const productPayload = buildProductPayload();

        if (!productPayload.main_category_id) {
          Toast.show({
            type: "error",
            text1: validationTrans.validationError,
            text2:
              translations.pleaseSelectCategory ||
              "Please select a main category",
            visibilityTime: 4000,
          });
          return;
        }

        const { product, error: createError } = await createProduct(
          currentUser.id,
          productPayload
        );

        if (createError) {
          let errorMessage =
            translations.failedToSaveProduct ||
            "Failed to save product. Please try again.";
          if (createError.code === "23503") {
            errorMessage =
              translations.invalidCategorySelected ||
              "Invalid category selected. Please choose a valid category.";
          } else if (createError.code === "23514") {
            errorMessage =
              translations.invalidProductData ||
              "Invalid product data. Please check your inputs.";
          }

          Toast.show({
            type: "error",
            text1: translations.error || "Error",
            text2: errorMessage,
            visibilityTime: 4000,
          });
          return;
        }

        if (!product) {
          Toast.show({
            type: "error",
            text1: translations.error || "Error",
            text2:
              translations.failedToSaveProduct ||
              "Failed to save product. Please try again.",
            visibilityTime: 4000,
          });
          return;
        }

        // Success handling with navigation option
        Alert.alert(
          translations.success || "Success",
          translations.productSavedSuccessfully ||
            "Product saved successfully!",
          [
            {
              text: translations.viewProduct || "View Product",
              onPress: () =>
                navigation?.navigate("ProductDetails", {
                  id: product.product_id,
                }),
            },
            {
              text: translations.ok || "OK",
              style: "default",
            },
          ]
        );

        reset();
        setInitialImages({ mainPhoto: "", descriptionPhotos: [] });
        setIsDirty(false);
      } catch (error) {
        let errorMessage =
          translations.failedToSaveProduct ||
          "Failed to save product. Please try again.";
        if (error instanceof Error && error.message.includes("network")) {
          errorMessage =
            translations.networkError ||
            "Network error. Please check your connection and try again.";
        }
        Alert.alert(translations.error || "Error", errorMessage, [
          { text: translations.ok || "OK" },
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [
      validateRequiredFields,
      validationTrans,
      translations,
      buildProductPayload,
      reset,
      navigation,
    ]
  );

  // Enhanced cancel handling with better UX
  const handleCancel = useCallback(() => {
    if (!isDirty) {
      reset();
      Toast.show({
        type: "info",
        text1: translations.cancelled || "Cancelled",
        text2: translations.noChangesMade || "No changes were made.",
        visibilityTime: 2000,
      });
      return;
    }
    setShowCancelModal(true);
  }, [isDirty, reset, translations]);

  const handleConfirmCancel = useCallback(async () => {
    setShowCancelModal(false);
    setIsDeletingImages(true);
    try {
      await deleteUploadedImages();
      reset();
      setIsDirty(false);
      Toast.show({
        type: "success",
        text1: translations.cancelled || "Cancelled",
        text2:
          translations.changesDiscarded || "All changes have been discarded.",
        visibilityTime: 2000,
      });
    } catch (error) {
      console.error("Error during cancel:", error);
    } finally {
      setIsDeletingImages(false);
    }
  }, [deleteUploadedImages, reset, translations]);

  const handleFieldChange = useCallback(
    (fieldName: string, value: any) => {
      setField(fieldName as any, value);
    },
    [setField]
  );

  const handleManualPhotoAdd = useCallback(
    (imageUrl: string) => {
      addDescriptionPhoto(imageUrl);
    },
    [addDescriptionPhoto]
  );

  const handleManualPhotoRemove = useCallback(
    (index: number) => {
      removeDescriptionPhoto(index);
    },
    [removeDescriptionPhoto]
  );

  const handleClearAllPhotos = useCallback(() => {
    Alert.alert(
      translations.confirmClear || "Clear All Photos",
      translations.confirmClearMessage ||
        "Are you sure you want to remove all additional photos?",
      [
        { text: translations.cancel || "Cancel", style: "cancel" },
        {
          text: translations.clear || "Clear",
          onPress: clearAllImages,
          style: "destructive",
        },
      ]
    );
  }, [clearAllImages, translations]);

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

      {/* Enhanced Manual Image Management Section */}
      {descriptionPhotos.length > 0 && (
        <View className="mb-4 p-4 bg-gray-50 rounded-lg">
          <TouchableOpacity
            className="mt-2 py-2 px-4 bg-red-100 rounded-lg"
            onPress={handleClearAllPhotos}
          >
            <Text className="text-red-600 text-center font-medium">
              {lang === "ar" ? "مسح جميع الصور" : "Clear All Photos"}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Product Form */}
      <ProductForm
        language={lang as "ar" | "en" | "fr"}
        translations={translations}
        initialData={{ name, description, price }}
        saveButtonColor="#10B981"
        showClearButton={true}
        showCancelButton={false}
        disabled={isLoading || isDeletingImages || isUploadingImage}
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
            onValueChange={(value) => handleFieldChange("category1", value)}
            language={lang}
            placeholder={formLabels[lang].category1}
          />
        </View>

        {/* Sub Category */}
        {category1 && (
          <View className="mb-4">
            <CustomPickerV2
              label={formLabels[lang].category2}
              items={category2Options}
              value={category2}
              onValueChange={(value) => handleFieldChange("category2", value)}
              language={lang}
              placeholder={formLabels[lang].category2}
            />
          </View>
        )}

        {/* Specific Item */}
        {category2 && category3Options.length > 0 && (
          <View className="mb-4">
            <CustomPickerV2
              label={formLabels[lang].category3}
              items={category3Options}
              value={category3}
              onValueChange={(value) => handleFieldChange("category3", value)}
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
          disabled={isLoading || isDeletingImages || isUploadingImage}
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
          disabled={isLoading || isDeletingImages || isUploadingImage}
          activeOpacity={0.8}
        >
          {isDeletingImages ? (
            <>
              <ActivityIndicator color="gray" size="small" />
              <Text className="text-gray-500 font-semibold text-base ml-2">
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

      {/* Form Status Indicator */}
      {isDirty && (
        <View className="px-4 pb-4">
          <Text className="text-center text-sm text-amber-600 font-medium">
            {translations.unsavedChanges || "You have unsaved changes"}
          </Text>
        </View>
      )}

      {/* Image Status Indicators */}
      {mainPhoto && (
        <View className="px-4 pb-2">
          <Text className="text-center text-sm text-green-600">
            {lang === "ar" ? "تم رفع الصورة الرئيسية" : "Main photo uploaded"}
          </Text>
        </View>
      )}

      {descriptionPhotos.length > 0 && (
        <View className="px-4 pb-2">
          <Text className="text-center text-sm text-blue-600">
            {lang === "ar"
              ? `${descriptionPhotos.length} صور إضافية`
              : `${descriptionPhotos.length} additional photos`}
          </Text>
        </View>
      )}

      {/* Image cleanup indicator */}
      {isDeletingImages && (
        <View className="px-4 pb-4">
          <Text className="text-center text-sm text-orange-600">
            {translations.deletingImages || "Deleting uploaded images..."}
          </Text>
        </View>
      )}

      {/* Custom Cancel Modal */}
      <CustomCancelModal
        visible={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirm={handleConfirmCancel}
        lang={lang}
        isDeleting={isDeletingImages}
      />
    </SafeAreaScrollView>
  );
};

export default Create;
