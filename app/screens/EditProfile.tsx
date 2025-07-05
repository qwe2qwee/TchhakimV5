import ProfileFormFields from "@/components/EditPage/ProfileFormFields";
import ProfileImagePicker from "@/components/EditPage/ProfileImagePicker";
import SaveButton from "@/components/EditPage/SaveButton";
import ProfileSkeleton from "@/components/EditPage/SkeletonPlaceholder";
import NavTop from "@/components/Products/NavTop";
import SafeAreaScrollView from "@/components/ui/SafeAreaScrollView";
import { translationsEdit } from "@/constants/langs/EditPage";
import { useAuth } from "@/hooks/useAuth";
import {
  deleteFromE2,
  extractKeyFromUrl,
  uploadProfileToIdrivee2,
} from "@/lib/idriveE2Simple";
import { ProfileImage } from "@/types";
import { useRouter } from "expo-router";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Dimensions,
  PixelRatio,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Toast from "react-native-toast-message";

// Get screen dimensions
const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

// Responsive scaling functions
const scale = (size: number) => (screenWidth / 375) * size;
const verticalScale = (size: number) => (screenHeight / 812) * size;
const moderateScale = (size: number, factor = 0.5) =>
  size + (scale(size) - size) * factor;

// Get font scale
const fontScale = PixelRatio.getFontScale();

// Responsive font size
const responsiveFontSize = (size: number) => {
  const newSize = moderateScale(size);
  if (Platform.OS === "ios") {
    return Math.max(newSize / fontScale, 12);
  }
  return Math.max(newSize, 12);
};

// Device type detection
const isSmallDevice = screenWidth < 350;
const isMediumDevice = screenWidth >= 350 && screenWidth < 400;
const isLargeDevice = screenWidth >= 400;

const EditProfile: React.FC = () => {
  const {
    user,
    lang: language,
    refreshUserProfile,
    updateProfile,
    isLoading: userLoading,
  } = useAuth();

  const router = useRouter();
  const t = translationsEdit[language || "en"];
  const saveInProgressRef = useRef(false);

  const memoizedUser = useMemo(() => user, [user?.id]);

  // Safe navigation
  useEffect(() => {
    if (!user && !userLoading) {
      router.replace("/(auth)");
    }
  }, [user, userLoading, router]);

  const [formData, setFormData] = useState({
    name: "",
    birthDay: "",
    email: "",
    phoneNumber: "",
    gender: "",
  });

  const [profileImage, setProfileImage] = useState<ProfileImage | null>(null);
  const [loadingStates, setLoadingStates] = useState({
    saving: false,
    uploadingImage: false,
    refreshing: false,
  });
  const [validationErrors, setValidationErrors] = useState<{
    [key: string]: string | undefined;
  }>({});

  // Update data when user changes
  useEffect(() => {
    if (memoizedUser) {
      setFormData({
        name: memoizedUser.name || "",
        birthDay: memoizedUser?.profile?.birth_day || "",
        email: memoizedUser?.email || "",
        phoneNumber: memoizedUser?.phone || "",
        gender: memoizedUser?.profile?.gender || "",
      });
    }
  }, [memoizedUser]);

  // Enhanced Toast function
  const showToast = useCallback(
    (type: "success" | "error" | "info", title: string, message?: string) => {
      Toast.show({
        type,
        text1: title,
        text2: message,
        visibilityTime: type === "success" ? 3000 : 5000,
        autoHide: true,
        topOffset: verticalScale(60),
      });
    },
    []
  );

  const validateForm = useCallback(() => {
    const errors: { [key: string]: string } = {};

    if (!formData.name.trim()) {
      errors.name = t.nameRequired;
    } else if (formData.name.trim().length < 2) {
      errors.name = t.nameMinLength;
    }

    if (!formData.email.trim()) {
      errors.email = t.emailInvalid;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = t.emailInvalid;
    }

    if (
      formData.phoneNumber &&
      !/^\+?\d{7,15}$/.test(formData.phoneNumber.replace(/\s/g, ""))
    ) {
      errors.phoneNumber = t.phoneInvalid || "رقم الجوال غير صالح";
    }

    return errors;
  }, [formData, t]);

  const saveChanges = useCallback(async () => {
    try {
      if (saveInProgressRef.current || loadingStates.saving) {
        return;
      }

      const errors = validateForm();
      if (Object.keys(errors).length > 0) {
        setValidationErrors(errors);
        showToast(
          "error",
          t.validationError,
          Object.values(errors).join(" • ")
        );
        return;
      }

      saveInProgressRef.current = true;
      setLoadingStates((prev) => ({ ...prev, saving: true }));

      let profile_image_url = profileImage?.uri;

      // Upload image if new
      if (profileImage?.uri && profileImage.uri.startsWith("file://")) {
        try {
          profile_image_url = await uploadImageSafely(profileImage);
        } catch (uploadError: any) {
          showToast("error", t.error, uploadError.message);
          return;
        }
      }

      const result = await updateProfile(
        {
          full_name: formData.name.trim(),
          gender:
            formData.gender === "male" || formData.gender === "female"
              ? formData.gender
              : undefined,
          birth_day: formData.birthDay,
          profile_image: profile_image_url,
        },
        language
      );

      if (!result.success) {
        showToast(
          "error",
          t.error,
          result.error || "فشل في تحديث الملف الشخصي"
        );
        return;
      }

      // Update user data
      setLoadingStates((prev) => ({ ...prev, refreshing: true }));
      await refreshUserProfile(language);

      // Success toast
      showToast("success", t.profileUpdated, t.profileUpdatedMessage);

      // Navigate back after short delay
      setTimeout(() => {
        router.replace("/Profile");
      }, 1500);
    } catch (error: any) {
      console.error("Error saving profile:", error);
      showToast("error", t.error, error.message || "حدث خطأ غير متوقع");
    } finally {
      saveInProgressRef.current = false;
      setLoadingStates((prev) => ({
        ...prev,
        saving: false,
        refreshing: false,
      }));
    }
  }, [
    formData,
    profileImage,
    updateProfile,
    refreshUserProfile,
    router,
    t,
    validateForm,
    loadingStates.saving,
    showToast,
  ]);

  const updateFormData = useCallback(
    (field: string, value: string) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      if (validationErrors[field]) {
        setValidationErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    },
    [validationErrors]
  );

  const handleSavePress = useCallback(() => {
    if (loadingStates.saving || saveInProgressRef.current) {
      return;
    }
    saveChanges();
  }, [saveChanges, loadingStates.saving]);

  // Image validation with Toast
  const handleImageChange = useCallback(
    (image: ProfileImage | null) => {
      if (image && image.size && image.size > 5 * 1024 * 1024) {
        showToast(
          "error",
          t.fileTooLargeText || "حجم الملف كبير",
          t.fileTooLargeMessage || "يرجى اختيار صورة أصغر من 5 ميجابايت"
        );
        return;
      }
      setProfileImage(image);
    },
    [t, showToast]
  );

  // If no user and loading finished
  if (!memoizedUser) {
    return null;
  }

  // Enhanced upload function with advanced error handling
  const uploadImageSafely = useCallback(
    async (image: ProfileImage): Promise<string> => {
      try {
        setLoadingStates((prev) => ({ ...prev, uploadingImage: true }));

        // Delete old image
        const oldImage = memoizedUser.profile?.profile_image;
        if (oldImage?.startsWith("http") && oldImage.includes("idrivee2")) {
          try {
            const oldKey = extractKeyFromUrl(oldImage);
            await deleteFromE2(oldKey);
          } catch (deleteError) {
            console.warn("Failed to delete old image:", deleteError);
          }
        }

        // Upload new image with enhanced error handling
        const uploadedUrl = await uploadProfileToIdrivee2(image);

        if (!uploadedUrl || typeof uploadedUrl !== "string") {
          throw new Error(
            t.uploadFailed || "فشل في رفع الصورة - رابط غير صالح"
          );
        }

        // Validate URL
        if (!uploadedUrl.startsWith("http")) {
          throw new Error(
            t.uploadFailed || "فشل في رفع الصورة - رابط غير صحيح"
          );
        }

        return uploadedUrl;
      } catch (error: any) {
        console.error("Image upload error:", error);

        // Custom error messages based on error type
        let errorMessage = t.uploadFailed || "فشل في رفع الصورة";

        if (
          error.message?.includes("network") ||
          error.message?.includes("fetch")
        ) {
          errorMessage = "مشكلة في الاتصال، يرجى المحاولة مرة أخرى";
        } else if (
          error.message?.includes("size") ||
          error.message?.includes("large")
        ) {
          errorMessage = "حجم الصورة كبير جداً";
        } else if (
          error.message?.includes("format") ||
          error.message?.includes("type")
        ) {
          errorMessage = "نوع الصورة غير مدعوم";
        }

        throw new Error(errorMessage);
      } finally {
        setLoadingStates((prev) => ({ ...prev, uploadingImage: false }));
      }
    },
    [memoizedUser, t]
  );

  // Show skeleton during loading
  if (userLoading || (!memoizedUser && userLoading !== false)) {
    return (
      <SafeAreaScrollView style={styles.container} className="bg-bgcolor">
        <NavTop title={t.title} />
        <ProfileSkeleton />
      </SafeAreaScrollView>
    );
  }

  return (
    <>
      <SafeAreaScrollView
        style={styles.container}
        className="bg-bgcolor"
        contentContainerStyle={styles.scrollContent}
      >
        <NavTop title={t.title} />

        <View style={styles.profileSection}>
          <ProfileImagePicker
            initialImageUri={memoizedUser?.profile?.profile_image}
            onImageChange={handleImageChange}
            uploadingImage={loadingStates.uploadingImage}
            loadingText={t.selectingImage}
            permissionDeniedText={t.permissionDenied}
            permissionMessage={t.permissionMessage}
            fileTooLargeText={t.fileTooLarge}
            fileTooLargeMessage={t.fileTooLargeMessage}
            errorText={t.error}
            cancelText={t.cancel}
            settingsText={t.settings}
            changeProfilePictureLabel={t.changeProfilePicture}
            changeProfilePictureHint={t.changeProfilePictureHint}
            removeImageLabel={t.removeImage}
          />
          <Text style={styles.userName}>{memoizedUser?.name}</Text>

          {/* Refresh indicator */}
          {loadingStates.refreshing && (
            <View style={styles.refreshingIndicator}>
              <ActivityIndicator size="small" color="#007AFF" />
              <Text style={styles.refreshingText}>جاري التحديث...</Text>
            </View>
          )}
        </View>

        <View style={styles.formContainer}>
          <ProfileFormFields
            formData={formData}
            validationErrors={validationErrors}
            language={language}
            onChangeField={updateFormData}
            onDateChange={(date) =>
              updateFormData("birthDay", date.toISOString().split("T")[0])
            }
            onGenderChange={(gender) => updateFormData("gender", gender)}
          />
        </View>

        {/* Enhanced save button */}
        <EnhancedSaveButton
          onPress={handleSavePress}
          loading={loadingStates.saving}
          disabled={
            loadingStates.saving ||
            loadingStates.uploadingImage ||
            saveInProgressRef.current
          }
          title={t.save}
          loadingTitle={t.savingChanges}
        />
      </SafeAreaScrollView>
    </>
  );
};

// Enhanced Save Button Component
const EnhancedSaveButton: React.FC<{
  onPress: () => void;
  loading: boolean;
  disabled: boolean;
  title: string;
  loadingTitle: string;
}> = ({ onPress, loading, disabled, title, loadingTitle }) => {
  return (
    <View style={styles.saveButtonContainer}>
      <SaveButton
        onPress={onPress}
        loading={loading}
        disabled={disabled}
        title={loading ? loadingTitle : title}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAFA",
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: verticalScale(20),
  },
  profileSection: {
    width: "100%",
    alignItems: "center",
    marginBottom: verticalScale(isSmallDevice ? 15 : 20),
    marginTop: verticalScale(isSmallDevice ? 15 : 20),
    paddingHorizontal: scale(16),
  },
  userName: {
    textAlign: "center",
    color: "#888",
    fontSize: responsiveFontSize(isSmallDevice ? 14 : 16),
    fontWeight: "500",
    marginTop: verticalScale(8),
    paddingHorizontal: scale(16),
    lineHeight: responsiveFontSize(isSmallDevice ? 18 : 20),
  },
  refreshingIndicator: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: verticalScale(8),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(6),
    backgroundColor: "#F0F8FF",
    borderRadius: moderateScale(12),
    minHeight: verticalScale(32),
  },
  refreshingText: {
    marginLeft: scale(8),
    color: "#007AFF",
    fontSize: responsiveFontSize(12),
    fontWeight: "500",
    lineHeight: responsiveFontSize(16),
  },
  formContainer: {
    flex: 1,
    paddingHorizontal: scale(isSmallDevice ? 12 : 16),
  },
  saveButtonContainer: {
    paddingHorizontal: scale(isSmallDevice ? 12 : 20),
    paddingVertical: verticalScale(isSmallDevice ? 15 : 20),
    paddingBottom: verticalScale(isSmallDevice ? 20 : 30),
  },
  saveButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minHeight: verticalScale(48),
  },
  saveButtonSpinner: {
    marginRight: scale(8),
  },
  saveButtonText: {
    color: "white",
    fontSize: responsiveFontSize(16),
    fontWeight: "600",
    lineHeight: responsiveFontSize(20),
  },
});

export default EditProfile;
