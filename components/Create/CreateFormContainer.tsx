// screens/Create/components/CreateFormContainer.tsx
import { formLabels } from "@/constants/langs/CreateLang";
import React, { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import CreateErrorModal from "@/components/Create/CreateErrorModal";
import { CustomCancelModal } from "@/components/Create/CustomCancelModal";
import { useCreateLogic } from "@/hooks/useCreateLogic";
import { useResponsive } from "@/hooks/useResponsive";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ActionButtonsSection } from "./ActionButtonsSection";
import { CategoryPickerSection } from "./CategoryPickerSection";
import { IndicatorsSection } from "./IndicatorsSection";
import { ProductFormSection } from "./ProductFormSection";
import { ProductPhotoSection } from "./ProductPhotoSection";

interface CreateFormContainerProps {
  navigation: any;
}

export const CreateFormContainer: React.FC<CreateFormContainerProps> = ({
  navigation,
}) => {
  const {
    lang,
    translations,
    isDirty,
    isLoading,
    isDeletingImages,
    showCancelModal,
    errorModalVisible,
    errorModalMessage,
    mainPhoto,
    descriptionPhotos,
    isUploadingImage,
    category2Options,
    category3Options,
    handleSaveProduct,
    handleCancel,
    handleConfirmCancel,
    handleFieldChange,
    handlePhotosChange,
    handleClearAllPhotos,
    setShowCancelModal,
    setErrorModalVisible,
    photoPickerRef,
  } = useCreateLogic(navigation);

  const insets = useSafeAreaInsets();

  const {
    height: screenHeight,
    isSmallScreen,
    isLargeScreen,
  } = useResponsive();
  const TABSBUTONSAREAE = useMemo(() => {
    if (isSmallScreen) return 100;
    if (isLargeScreen) return 80;
    return Math.min(Math.max(screenHeight * 0.22, 100), 50); // متوازن
  }, [screenHeight, isSmallScreen, isLargeScreen]);

  return (
    <View
      style={[
        styles.safeArea,
        { paddingBottom: TABSBUTONSAREAE, paddingTop: insets.top },
      ]}
    >
      <ScrollView
        contentContainerStyle={[styles.scrollViewContent]}
        showsVerticalScrollIndicator={false}
        style={[styles.scrollView]}
      >
        {/* Title */}
        <Text
          className={`text-2xl font-bold text-gray-900 mb-6 ${
            lang === "ar" ? "text-right" : "text-left"
          }`}
        >
          {formLabels[lang].title}
        </Text>
        {/* Photo Section */}
        <ProductPhotoSection
          lang={lang}
          descriptionPhotos={descriptionPhotos}
          photoPickerRef={photoPickerRef}
          onPhotosChange={handlePhotosChange}
          onClearAllPhotos={handleClearAllPhotos}
        />
        {/* Product Form Section */}
        <ProductFormSection
          lang={lang}
          translations={translations}
          isLoading={isLoading}
          isDeletingImages={isDeletingImages}
          isUploadingImage={isUploadingImage}
          onSave={handleSaveProduct}
          onCancel={handleCancel}
          onFieldChange={handleFieldChange}
        />
        {/* Category Picker Section */}
        <CategoryPickerSection
          lang={lang}
          category2Options={category2Options}
          category3Options={category3Options}
          onFieldChange={handleFieldChange}
        />
        {/* Action Buttons Section */}
        <ActionButtonsSection
          lang={lang}
          translations={translations}
          isLoading={isLoading}
          isDeletingImages={isDeletingImages}
          isUploadingImage={isUploadingImage}
          onSave={handleSaveProduct}
          onCancel={handleCancel}
        />
        {/* Indicators Section */}
        <IndicatorsSection
          lang={lang}
          isDirty={isDirty}
          mainPhoto={mainPhoto}
          descriptionPhotos={descriptionPhotos}
          isDeletingImages={isDeletingImages}
        />
        {/* Modals */}
        <CustomCancelModal
          visible={showCancelModal}
          onClose={() => setShowCancelModal(false)}
          onConfirm={handleConfirmCancel}
          lang={lang}
          isDeleting={isDeletingImages}
        />
        <CreateErrorModal
          isVisible={errorModalVisible}
          errorMessage={errorModalMessage}
          onClose={() => setErrorModalVisible(false)}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollView: {
    flex: 1,
    width: "100%",
  },
  scrollViewContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
});
