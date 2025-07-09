// hooks/useCreateLogic.ts
import { useAuth } from "@/hooks/useAuth";
import { deleteAllFromE2 } from "@/lib/idriveE2Simple";
import { useCreateProductStore } from "@/stores/useCreatePorduct";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert } from "react-native";
import Toast from "react-native-toast-message";

import { categoryOptions } from "@/constants";
import {
  translationsProdut,
  validationTranslations,
} from "@/constants/langs/CreateLang";
import { getCurrentUser } from "@/lib/supabaseAPIS/Auth";
import { createProduct } from "@/lib/supabaseAPIS/Products";
import { ProductData } from "@/types";
import { ProductPayload } from "@/types/product";

const getTranslations = (lang: string) => {
  return (
    translationsProdut[lang as keyof typeof translationsProdut] ||
    translationsProdut.ar
  );
};

export const useCreateLogic = (navigation: any) => {
  const { lang } = useAuth();

  // Store state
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

  // Local state
  const [isLoading, setIsLoading] = useState(false);
  const [isDeletingImages, setIsDeletingImages] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [errorModalVisible, setErrorModalVisible] = useState(false);
  const [errorModalMessage, setErrorModalMessage] = useState("");

  // Track initial images to know what to delete on cancel
  const [initialImages, setInitialImages] = useState<{
    mainPhoto: string;
    descriptionPhotos: string[];
  }>({ mainPhoto: "", descriptionPhotos: [] });

  // Refs
  const photoPickerRef = useRef<any>(null);

  // Memoized translations
  const translations = useMemo(() => getTranslations(lang), [lang]);
  const validationTrans = useMemo(
    () =>
      validationTranslations[lang as keyof typeof validationTranslations] ||
      validationTranslations.en,
    [lang]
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
        const { data: currentUser, error: userError } = await getCurrentUser(
          lang
        );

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

          if (createError.code === "P0001") {
            errorMessage = createError.message || errorMessage;
          } else if (createError.code === "23503") {
            errorMessage =
              translations.invalidCategorySelected ||
              "Invalid category selected.";
          } else if (createError.code === "23514") {
            errorMessage =
              translations.invalidProductData || "Invalid product data.";
          }

          setErrorModalMessage(errorMessage);
          setErrorModalVisible(true);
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

  return {
    // State
    lang,
    translations,
    validationTrans,
    isDirty,
    isLoading,
    isDeletingImages,
    showCancelModal,
    errorModalVisible,
    errorModalMessage,

    // Store state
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

    // Computed values
    category2Options,
    category3Options,
    allPhotos,

    // Refs
    photoPickerRef,

    // Handlers
    handleSaveProduct,
    handleCancel,
    handleConfirmCancel,
    handleFieldChange,
    handlePhotosChange,
    handleManualPhotoAdd,
    handleManualPhotoRemove,
    handleClearAllPhotos,

    // Setters
    setShowCancelModal,
    setErrorModalVisible,

    // Store methods
    reset,
    clearAllImages,
  };
};
