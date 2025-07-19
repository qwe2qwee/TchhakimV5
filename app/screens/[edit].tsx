import { GuestPrompt } from "@/components/Auth/GuestPrompt";
import { CustomCancelModal } from "@/components/Create/CustomCancelModal";
import CustomPickerV2 from "@/components/Create/CustomPickerV2";
import PhotoPicker from "@/components/Create/PhotoPicker";
import ProductForm from "@/components/Create/ProductForm";
import SafeAreaScrollView from "@/components/ui/SafeAreaScrollView";
import { useToast } from "@/components/ui/toast/ToastContext";
import { categoryOptions, chadCities } from "@/constants";
import {
  formLabels,
  translationsProdut,
  validationTranslations,
} from "@/constants/langs/CreateLang";
import { useAuth, useAuthLang } from "@/hooks/useAuth";
import { deleteAllFromE2 } from "@/lib/idriveE2Simple";
import { getCurrentUser } from "@/lib/supabaseAPIS/Auth";
import { updateProduct } from "@/lib/supabaseAPIS/Products";
import { useEditStore } from "@/stores/EditStore";
import { useCreateProductStore } from "@/stores/useCreatePorduct";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import isEqual from "lodash.isequal";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";

// Enhanced translations for error messages
const errorTranslations = {
  ar: {
    failedToDeleteImages: "فشل في حذف بعض الصور. قد لا تزال موجودة في التخزين.",
    errorDeletingImages: "خطأ في حذف الصور",
    productnotfound: "لم يتم العثور على المنتج",
    cleaningUp: "جاري التنظيف...",
    deletingImages: "جاري حذف الصور المرفوعة...",
    unsavedChanges: "لديك تغييرات غير محفوظة",
    mainPhotoUploaded: "تم رفع الصورة الرئيسية",
    additionalPhotos: "صور إضافية",
    updating: "جاري التحديث...",
    updateProduct: "تحديث المنتج",
    cancel: "إلغاء",
    goBack: "العودة",
    editProduct: "تعديل المنتج",
    noProductData: "لم يتم العثور على بيانات المنتج. يرجى المحاولة مرة أخرى.",
  },
  en: {
    failedToDeleteImages:
      "Failed to delete some images. They may still exist in storage.",
    errorDeletingImages: "Error deleting images",
    cleaningUp: "Cleaning up...",
    deletingImages: "Deleting uploaded images...",
    unsavedChanges: "You have unsaved changes",
    productnotfound: "Product not found",
    mainPhotoUploaded: "Main photo uploaded",
    additionalPhotos: "additional photos",
    updating: "Updating...",
    updateProduct: "Update Product",
    cancel: "Cancel",
    goBack: "Go Back",
    editProduct: "Edit Product",
    noProductData: "No product data found. Please try again.",
  },
  fr: {
    failedToDeleteImages:
      "Échec de la suppression de certaines images. Elles peuvent encore exister dans le stockage.",
    errorDeletingImages: "Erreur lors de la suppression des images",
    cleaningUp: "Nettoyage en cours...",
    deletingImages: "Suppression des images téléchargées...",
    unsavedChanges: "Vous avez des modifications non sauvegardées",
    mainPhotoUploaded: "Photo principale téléchargée",
    additionalPhotos: "photos supplémentaires",
    updating: "Mise à jour...",
    productnotfound: "Produit non trouvé",
    updateProduct: "Mettre à jour le produit",
    cancel: "Annuler",
    goBack: "Retour",
    editProduct: "Modifier le produit",
    noProductData: "Aucune donnée de produit trouvée. Veuillez réessayer.",
  },
};

// Utility functions
const getTranslations = (lang: string) => {
  return (
    translationsProdut[lang as keyof typeof translationsProdut] ||
    translationsProdut.ar
  );
};

const getErrorTranslations = (lang: string) => {
  return (
    errorTranslations[lang as keyof typeof errorTranslations] ||
    errorTranslations.en
  );
};

interface InitialState {
  name: string;
  description: string;
  price: string;
  mainImage: string;
  additionalImages: string[];
  city: string;
  category1: string;
  category2: string;
  category3: string;
}

const EditProduct = () => {
  const lang = useAuthLang();
  const { user } = useAuth();
  const router = useRouter();
  const isGuest = user?.isGuest ?? true;

  const { productData, clearProductData } = useEditStore();

  const {
    name,
    description,
    price,
    mainPhoto: mainImage,
    descriptionPhotos: additionalImages,
    city,
    isUploadingImage,
    category1,
    category2,
    category3,
    setField,
    handlePhotosChange,
    removeDescriptionPhoto,
    getAllPhotos,
    reset,
    clearAllImages,
  } = useCreateProductStore();

  const [isLoading, setIsLoading] = useState(false);
  const [isDeletingImages, setIsDeletingImages] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const { showToast } = useToast();

  // Track initial images and state
  const [initialImages, setInitialImages] = useState<{
    mainImage: string;
    additionalImages: string[];
  }>({ mainImage: "", additionalImages: [] });

  const [initialState, setInitialState] = useState<InitialState>({
    name: "",
    description: "",
    price: "",
    mainImage: "",
    additionalImages: [],
    city: "",
    category1: "",
    category2: "",
    category3: "",
  });

  const translations = useMemo(() => getTranslations(lang), [lang]);
  const errorTrans = useMemo(() => getErrorTranslations(lang), [lang]);
  const validationTrans = useMemo(
    () =>
      validationTranslations[lang as keyof typeof validationTranslations] ||
      validationTranslations.en,
    [lang]
  );

  const photoPickerRef = useRef<any>(null);

  // Memoized category options with better performance
  const category2Options = useMemo(() => {
    if (!category1) return [];
    return categoryOptions.category2[category1] || [];
  }, [category1]);

  const category3Options = useMemo(() => {
    if (!category2) return [];
    return categoryOptions.category3[category2] || [];
  }, [category2]);

  // Memoized photos for better performance
  const allPhotos = useMemo(
    () => getAllPhotos(),
    [mainImage, additionalImages]
  );

  // Initialize form with product data
  useEffect(() => {
    if (!productData) {
      router.back();
      return;
    }

    const productImages = productData.images || [];
    const mainImg = productImages[0] || "";
    const additionalImg = productImages.slice(1) || [];

    // Batch set fields
    const initialValues: InitialState = {
      name: productData.title || "",
      description: productData.description || "",
      price: productData.price?.toString() || "",
      mainImage: mainImg,
      additionalImages: [...additionalImg],
      city: productData.location || "",
      category1: productData.main_category_id || "",
      category2: productData.sub_category_id || "",
      category3: productData.sub_sub_category_id || "",
    };

    // Set all fields at once
    Object.entries(initialValues).forEach(([key, value]) => {
      if (key === "mainImage") {
        setField("mainPhoto", value);
      } else if (key === "additionalImages") {
        setField("descriptionPhotos", value);
      } else if (
        key === "name" ||
        key === "description" ||
        key === "price" ||
        key === "city" ||
        key === "category1" ||
        key === "category2" ||
        key === "category3"
      ) {
        setField(key, value);
      }
    });

    setInitialState(initialValues);
    setInitialImages({
      mainImage: mainImg,
      additionalImages: [...additionalImg],
    });
  }, [productData, setField, router]);

  // Optimized dirty checking with deep comparison
  useEffect(() => {
    const currentState: InitialState = {
      name,
      description,
      price,
      mainImage,
      additionalImages,
      city: city || "",
      category1: category1 || "",
      category2: category2 || "",
      category3: category3 || "",
    };

    const hasChanges = !isEqual(currentState, initialState);
    setHasUnsavedChanges(hasChanges);
  }, [
    name,
    description,
    price,
    mainImage,
    city,
    category1,
    category2,
    category3,
    additionalImages,
    initialState,
  ]);

  useFocusEffect(
    useCallback(() => {
      // لما يدخل للصفحة
      return () => {
        // لما يخرج من الصفحة (onBlur)
        reset();
      };
    }, [reset])
  );

  // Enhanced validation function
  const validateRequiredFields = useCallback(() => {
    const errors: string[] = [];

    if (!name?.trim()) errors.push(validationTrans.productName);
    if (!description?.trim()) errors.push(validationTrans.description);
    if (!price || isNaN(parseFloat(price)) || parseFloat(price) <= 0)
      errors.push(validationTrans.price);
    if (!mainImage) errors.push(validationTrans.mainPhoto);
    if (!city) errors.push(validationTrans.city);
    if (!category1) errors.push(validationTrans.mainCategory);

    return errors.length > 0 ? errors[0] : null;
  }, [name, description, price, mainImage, city, category1, validationTrans]);

  // Enhanced image deletion with better error handling
  const deleteUploadedImages = useCallback(async () => {
    if (!user) return;

    const initialSet = new Set(initialImages.additionalImages);
    const imagesToDelete: string[] = [];

    if (mainImage && mainImage !== initialImages.mainImage) {
      imagesToDelete.push(mainImage);
    }

    for (const photo of additionalImages) {
      if (!initialSet.has(photo)) {
        imagesToDelete.push(photo);
      }
    }

    if (imagesToDelete.length === 0) return;

    setIsDeletingImages(true);
    try {
      await deleteAllFromE2(imagesToDelete);
      console.log(`Successfully deleted ${imagesToDelete.length} images`);
    } catch (error) {
      console.error("Error deleting images:", error);
      showToast(errorTrans.failedToDeleteImages, "error");
    } finally {
      setIsDeletingImages(false);
    }
  }, [mainImage, additionalImages, initialImages, user, errorTrans, showToast]);

  const handleUpdateProduct = useCallback(async () => {
    const missingField = validateRequiredFields();
    if (missingField) {
      showToast(validationTrans.validationError, "error");
      return;
    }

    if (!productData?.product_id) {
      showToast(translations.noProductData, "error");
      return;
    }

    try {
      setIsLoading(true);
      const { data: currentUser, error: userError } = await getCurrentUser(
        lang
      );

      if (userError || !currentUser) {
        showToast(
          translations.pleaseLoginFirst ||
            "Please login first to update the product",
          "error"
        );
        return;
      }

      const updatePayload = {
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
        updated_at: new Date().toISOString(),
      };

      if (!updatePayload.main_category_id) {
        showToast(
          translations.pleaseSelectCategory || "Please select a main category",
          "error"
        );
        return;
      }

      const { product, error: updateError } = await updateProduct(
        productData.product_id,
        currentUser.id,
        updatePayload
      );

      if (updateError) {
        let errorMessage =
          translations.failedToSaveProduct ||
          "Failed to update product. Please try again.";

        if (updateError.code === "23503") {
          errorMessage =
            translations.invalidCategorySelected ||
            "Invalid category selected. Please choose a valid category.";
        } else if (updateError.code === "23514") {
          errorMessage =
            translations.invalidProductData ||
            "Invalid product data. Please check your inputs.";
        }

        showToast(errorMessage || translations.error, "error");
        return;
      }

      if (!product) {
        showToast(
          translations.failedToSaveProduct ||
            "Failed to update product. Please try again.",
          "error"
        );
        return;
      }

      // Success feedback
      showToast(
        translations.productSavedSuccessfully ||
          `Product "${product.title}" has been updated.`,
        "success"
      );

      // Update initial state
      const newInitialState: InitialState = {
        name,
        description,
        price,
        mainImage,
        additionalImages: [...additionalImages],
        city: city || "",
        category1: "",
        category2: "",
        category3: "",
      };

      setInitialState(newInitialState);
      setInitialImages({
        mainImage,
        additionalImages: [...additionalImages],
      });

      setHasUnsavedChanges(false);
      clearProductData();
      router.back();
    } catch (error) {
      let errorMessage =
        translations.failedToSaveProduct ||
        "Failed to update product. Please try again.";

      if (error instanceof Error && error.message.includes("network")) {
        errorMessage =
          translations.networkError ||
          "Network error. Please check your connection and try again.";
      }

      showToast(errorMessage, "error");
    } finally {
      setIsLoading(false);
    }
  }, [
    name,
    description,
    price,
    mainImage,
    city,
    category1,
    category2,
    category3,
    validateRequiredFields,
    validationTrans,
    translations,
    productData,
    allPhotos,
    clearProductData,
    router,
    additionalImages,
  ]);

  const handleCancel = useCallback(() => {
    if (!hasUnsavedChanges) {
      clearProductData();
      router.back();
      return;
    }
    setShowCancelModal(true);
  }, [hasUnsavedChanges, clearProductData, router]);

  const handleConfirmCancel = useCallback(async () => {
    setShowCancelModal(false);
    try {
      await deleteUploadedImages();
      clearProductData();
      router.back();
    } catch (error) {
      console.error("Error during cancel:", error);
      // Still navigate back even if cleanup fails
      clearProductData();
      router.back();
    }
  }, [deleteUploadedImages, clearProductData, router]);

  const handleFieldChange = useCallback(
    (fieldName: string, value: any) => {
      setField(fieldName as any, value);
    },
    [setField]
  );

  const handleManualPhotoRemove = useCallback(
    (index: number) => {
      removeDescriptionPhoto(index);
    },
    [removeDescriptionPhoto]
  );

  const handleClearAllPhotos = useCallback(() => {
    clearAllImages();
  }, [clearAllImages]);

  // Early returns for better performance
  if (isGuest) {
    return (
      <GuestPrompt
        messageKey="createProduct"
        icon="create-outline"
        lang={lang}
      />
    );
  }

  if (!productData) {
    return (
      <SafeAreaScrollView>
        <View className="flex-1 justify-center items-center p-6">
          <Text className="text-lg text-gray-500">
            {errorTrans.noProductData}
          </Text>
          <TouchableOpacity
            className="mt-4 bg-blue-500 px-6 py-3 rounded-lg"
            onPress={() => router.back()}
          >
            <Text className="text-white font-semibold">
              {errorTrans.goBack}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaScrollView>
    );
  }

  const isFormDisabled = isLoading || isDeletingImages || isUploadingImage;

  return (
    <SafeAreaScrollView>
      <Text
        className={`text-2xl font-bold text-gray-900 mb-6 ${
          lang === "ar" ? "text-right" : "text-left"
        }`}
      >
        {errorTrans.editProduct}
      </Text>

      <View className="mb-4">
        <PhotoPicker
          language={lang}
          ref={photoPickerRef}
          maxDescriptionPhotos={5}
          folderPrefix="products/"
          onPhotosChange={handlePhotosChange}
        />
      </View>

      <ProductForm
        language={lang as "ar" | "en" | "fr"}
        translations={translations}
        initialData={{ name, description, price }}
        saveButtonColor="#10B981"
        showClearButton={false}
        showCancelButton={false}
        disabled={isFormDisabled}
        onFieldChange={handleFieldChange}
        onSave={handleUpdateProduct}
        onCancel={handleCancel}
      />

      <View className="p-4">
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

        {category1 && category2Options.length > 0 && (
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
        <TouchableOpacity
          className={`flex-1 py-4 px-6 rounded-xl flex-row justify-center items-center ${
            isLoading ? "bg-gray-300" : "bg-emerald-500 shadow-lg"
          }`}
          onPress={handleUpdateProduct}
          disabled={isFormDisabled}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <>
              <ActivityIndicator color="white" size="small" />
              <Text className="text-white font-semibold text-base ml-2">
                {errorTrans.updating}
              </Text>
            </>
          ) : (
            <Text className="text-white font-semibold text-base">
              {errorTrans.updateProduct}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          className={`flex-1 py-4 px-6 rounded-xl flex-row justify-center items-center ${
            isDeletingImages
              ? "bg-gray-200 border border-gray-200"
              : "bg-gray-100 border border-gray-300"
          }`}
          onPress={handleCancel}
          disabled={isFormDisabled}
          activeOpacity={0.8}
        >
          {isDeletingImages ? (
            <>
              <ActivityIndicator color="gray" size="small" />
              <Text className="text-gray-500 font-semibold text-base ml-2">
                {errorTrans.cleaningUp}
              </Text>
            </>
          ) : (
            <Text
              className={`font-semibold text-base ${
                isFormDisabled ? "text-gray-400" : "text-gray-700"
              }`}
            >
              {errorTrans.cancel}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Status Messages */}
      {hasUnsavedChanges && (
        <View className="px-4 pb-4">
          <Text className="text-center text-sm text-amber-600">
            {errorTrans.unsavedChanges}
          </Text>
        </View>
      )}

      {mainImage && (
        <View className="px-4 pb-2">
          <Text className="text-center text-sm text-green-600">
            {errorTrans.mainPhotoUploaded}
          </Text>
        </View>
      )}

      {additionalImages.length > 0 && (
        <View className="px-4 pb-2">
          <Text className="text-center text-sm text-blue-600">
            {`${additionalImages.length} ${errorTrans.additionalPhotos}`}
          </Text>
        </View>
      )}

      {isDeletingImages && (
        <View className="px-4 pb-4">
          <Text className="text-center text-sm text-orange-600">
            {errorTrans.deletingImages}
          </Text>
        </View>
      )}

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

export default EditProduct;
