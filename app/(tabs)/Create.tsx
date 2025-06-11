import { GuestPrompt } from "@/components/Auth/GuestPrompt";
import CustomPickerV2 from "@/components/Create/CustomPickerV2";
import PhotoPicker from "@/components/Create/PhotoPicker";
import ProductForm from "@/components/Create/ProductForm";
import SafeAreaScrollView from "@/components/ui/SafeAreaScrollView";
import { categoryOptions, chadCities } from "@/constants";
import { formLabels, translationsProdut } from "@/constants/langs/CreateLang";
import { useAuthStore } from "@/stores/useAuthStore";
import { CreateProductData, ProductData } from "@/types";
import React, { useEffect, useState } from "react";
import { Alert, Text, View } from "react-native";

// Define translations for different languages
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

  const [productData, setProductData] = useState<CreateProductData>({
    mainPhoto: "",
    descriptionPhotos: [],
    totalPhotos: 0,
    hasMainPhoto: false,
    allPhotos: [],
    isComplete: false,
  });

  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [selectedCategory1, setSelectedCategory1] = useState<string | null>(
    null
  );
  const [selectedCategory2, setSelectedCategory2] = useState<string | null>(
    null
  );
  const [selectedCategory3, setSelectedCategory3] = useState<string | null>(
    null
  );

  const [isLoading, setIsLoading] = useState(false);

  // Get translations based on current language
  const translations = getTranslations(lang);

  // Reset dependent categories when parent category changes
  useEffect(() => {
    setSelectedCategory2(null);
    setSelectedCategory3(null);
  }, [selectedCategory1]);

  useEffect(() => {
    setSelectedCategory3(null);
  }, [selectedCategory2]);

  // Get category 2 options based on selected category 1
  const getCategory2Options = () => {
    if (!selectedCategory1) return [];
    return categoryOptions.category2[selectedCategory1] || [];
  };

  // Get category 3 options based on selected category 2
  const getCategory3Options = () => {
    if (!selectedCategory2) return [];
    return categoryOptions.category3[selectedCategory2] || [];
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
    console.log("Photos updated:", photoInfo);
    setProductData((prev) => ({
      ...prev,
      ...photoInfo,
    }));
  };

  const handleSaveProduct = async (formData: ProductData) => {
    try {
      setIsLoading(true);

      // Validate that we have at least a main photo
      if (!productData.hasMainPhoto) {
        Alert.alert("Error", "Please add a main photo before saving.");
        return;
      }

      // Create complete product data with all photo URLs
      const completeProductData = {
        ...formData,
        mainPhoto: productData.mainPhoto,
        descriptionPhotos: productData.descriptionPhotos,
        allPhotos: productData.allPhotos,
        totalPhotos: productData.totalPhotos,
      };

      // console.log("Complete Product Data:", completeProductData);
      // console.log("Main Photo URL:", productData.mainPhoto);
      // console.log("Description Photos URLs:", productData.descriptionPhotos);
      // console.log("All Photo URLs:", productData.allPhotos);

      // TODO: Add your API call here to save the product
      // await saveProduct(completeProductData);

      Alert.alert("Success", "Product saved successfully!", [
        {
          text: "OK",
          onPress: () => {
            // Reset form
            setProductData({
              mainPhoto: "",
              descriptionPhotos: [],
              totalPhotos: 0,
              hasMainPhoto: false,
              allPhotos: [],
              isComplete: false,
            });
          },
        },
      ]);
    } catch (error) {
      console.error("Error saving product:", error);
      Alert.alert("Error", "Failed to save product. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    Alert.alert(
      "Cancel",
      "Are you sure you want to cancel? All changes will be lost.",
      [
        { text: "Continue Editing", style: "cancel" },
        {
          text: "Cancel",
          style: "destructive",
          onPress: () => {
            // Reset form data
            setProductData({
              mainPhoto: "",
              descriptionPhotos: [],
              totalPhotos: 0,
              hasMainPhoto: false,
              allPhotos: [],
              isComplete: false,
            });
            // Navigate back or to another screen
            // navigation.goBack();
          },
        },
      ]
    );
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
      <PhotoPicker
        initialMainPhoto={productData.mainPhoto}
        initialDescriptionPhotos={productData.descriptionPhotos}
        language={lang}
        maxDescriptionPhotos={5}
        folderPrefix="products/"
        onPhotosChange={handlePhotosChange}
      />
      <ProductForm
        language={lang as "ar" | "en" | "fr"}
        translations={translations}
        onSave={handleSaveProduct}
        onCancel={handleCancel}
        initialData={{
          name: "",
          description: "",
          price: "",
        }}
        saveButtonColor="#10B981"
        showClearButton={true}
        showCancelButton={true}
        disabled={isLoading || !productData.hasMainPhoto} // Disable save if no main photo
      />
      <View className="p-4">
        <Text
          className={`text-2xl font-bold text-gray-900 mb-6 ${
            lang === "ar" ? "text-right" : "text-left"
          }`}
        >
          {formLabels[lang].title}
        </Text>

        {/* City Picker */}
        <CustomPickerV2
          label={formLabels[lang].city}
          items={chadCities}
          value={selectedCity}
          onValueChange={setSelectedCity}
          language={lang}
          searchable={true}
          required
          placeholder={formLabels[lang].city}
        />

        {/* Main Category */}
        <CustomPickerV2
          label={formLabels[lang].category1}
          items={categoryOptions.category1}
          value={selectedCategory1}
          onValueChange={setSelectedCategory1}
          language={lang}
          required
          placeholder={formLabels[lang].category1}
        />

        {/* Sub Category - Only show if main category is selected */}
        {selectedCategory1 && (
          <CustomPickerV2
            label={formLabels[lang].category2}
            items={getCategory2Options()}
            value={selectedCategory2}
            onValueChange={setSelectedCategory2}
            language={lang}
            placeholder={formLabels[lang].category2}
          />
        )}

        {/* Specific Item - Only show if sub category is selected */}
        {selectedCategory2 && getCategory3Options().length > 0 && (
          <CustomPickerV2
            label={formLabels[lang].category3}
            items={getCategory3Options()}
            value={selectedCategory3}
            onValueChange={setSelectedCategory3}
            language={lang}
            placeholder={formLabels[lang].category3}
          />
        )}

        {/* Debug Info */}
        <View className="mt-8 p-4 bg-white rounded-lg border border-gray-200">
          <Text className="text-sm text-gray-600 mb-2">Selected Values:</Text>
          <Text className="text-xs text-gray-500">
            City: {selectedCity || "None"}
          </Text>
          <Text className="text-xs text-gray-500">
            Category 1: {selectedCategory1 || "None"}
          </Text>
          <Text className="text-xs text-gray-500">
            Category 2: {selectedCategory2 || "None"}
          </Text>
          <Text className="text-xs text-gray-500">
            Category 3: {selectedCategory3 || "None"}
          </Text>
        </View>
      </View>{" "}
    </SafeAreaScrollView>
  );
};

export default Create;
