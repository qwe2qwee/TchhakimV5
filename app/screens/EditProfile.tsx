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
  Alert,
  BackHandler,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

// Components
import EnhancedSaveButton from "@/components/EditPage/EnhancedSaveButton";
import ProfileFormFields from "@/components/EditPage/ProfileFormFields";
import ProfileImagePicker from "@/components/EditPage/ProfileImagePicker";
import ProfileSkeleton from "@/components/EditPage/SkeletonPlaceholder";

// Hooks & Utils
import { useAuth } from "@/hooks/useAuth";
import { useProfileForm } from "@/hooks/useProfileForm";

import Header from "@/components/comon/Header";
import { useToast } from "@/components/ui/toast/ToastContext";
import { translationsEdit } from "@/constants/langs/EditPage";
import { uploadImageSafely } from "@/hooks/useupload";
import { ProfileImage } from "@/types";
import {
  isSmallDevice,
  moderateScale,
  responsiveFontSize,
  scale,
  verticalScale,
} from "@/utils/responsive";
import { useSafeNavigate } from "@/utils/useSafeNavigate";

const EditProfile: React.FC = () => {
  const {
    user,
    lang: language,
    refreshUserProfile,
    updateProfile,
    isLoading: userLoading,
  } = useAuth();
  const router = useRouter();
  const { replace } = useSafeNavigate();

  const t = translationsEdit[language || "en"];
  const saveInProgressRef = useRef(false);

  // Custom hook for form management
  const {
    formData,
    profileImage,
    validationErrors,
    updateFormData,
    validateForm,
    setProfileImage,
  } = useProfileForm(user, t);

  const { showToast: toust } = useToast();

  const [loadingStates, setLoadingStates] = useState({
    saving: false,
    uploadingImage: false,
    refreshing: false,
  });

  // Check if there are any changes made
  const hasChanges = useMemo(() => {
    if (!user) return false;

    return (
      formData.name.trim() !== user?.name ||
      formData.gender !== user?.profile?.gender ||
      formData.birthDay !== user?.profile?.birth_day ||
      formData.phoneNumber !== user?.profile?.phone ||
      (profileImage?.uri && profileImage.uri !== user?.profile?.profile_image)
    );
  }, [formData, profileImage, user]);

  // Toast helper with enhanced messages
  const showToast = useCallback(
    (type: "success" | "error" | "info", title: string, message: string) => {
      toust(message, type);
    },
    []
  );

  // Handle hardware back button
  const handleBackPress = useCallback(() => {
    if (loadingStates.saving) {
      showToast(
        "info",
        t.pleaseWait || "يرجى الانتظار",
        t.savingInProgress || "جاري حفظ التغييرات..."
      );
      return true; // Prevent going back
    }

    if (hasChanges) {
      Alert.alert(
        t.unsavedChanges || "تغييرات غير محفوظة",
        t.unsavedChangesMessage || "لديك تغييرات غير محفوظة. هل تريد المغادرة؟",
        [
          { text: t.cancel || "إلغاء", style: "cancel" },
          {
            text: t.leave || "مغادرة",
            style: "destructive",
            onPress: () => router.back(),
          },
        ]
      );
      return true;
    }

    return false;
  }, [loadingStates.saving, hasChanges, t, router]);

  // Safe navigation
  useEffect(() => {
    if (!user && !userLoading) {
      replace("/(auth)");
    }
  }, [user, userLoading, replace]);

  // Back handler setup
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      handleBackPress
    );
    return () => backHandler.remove();
  }, [handleBackPress]);

  // Auto-save functionality (optional - can be enabled/disabled)
  useEffect(() => {
    const autoSaveEnabled = false; // Set to true to enable auto-save

    if (!autoSaveEnabled || !hasChanges || loadingStates.saving) return;

    const autoSaveTimer = setTimeout(() => {
      // Silent auto-save
      console.log("Auto-saving changes...");
      // saveChanges(); // Uncomment to enable
    }, 30000); // 30 seconds

    return () => clearTimeout(autoSaveTimer);
  }, [formData, profileImage, hasChanges, loadingStates.saving]);

  // Handle image removal with confirmation
  const handleRemoveImage = useCallback(() => {
    Alert.alert(
      t.confirmRemoveImage || "إزالة الصورة",
      t.confirmRemoveImageMessage || "هل أنت متأكد من إزالة صورة الملف الشخصي؟",
      [
        { text: t.cancel || "إلغاء", style: "cancel" },
        {
          text: t.remove || "إزالة",
          style: "destructive",
          onPress: () => setProfileImage(null),
        },
      ]
    );
  }, [t, setProfileImage]);

  // Save function with enhanced error handling
  const saveChanges = useCallback(async () => {
    if (saveInProgressRef.current || loadingStates.saving) return;

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      showToast(
        "error",
        t.validationError || "خطأ في البيانات",
        Object.values(errors).join(" • ")
      );
      return;
    }

    try {
      saveInProgressRef.current = true;
      setLoadingStates((prev) => ({ ...prev, saving: true }));

      let profile_image_url = profileImage?.uri;

      // Upload image if new
      if (profileImage?.uri && profileImage.uri.startsWith("file://")) {
        setLoadingStates((prev) => ({ ...prev, uploadingImage: true }));

        profile_image_url = await uploadImageSafely(
          profileImage,
          user,
          setLoadingStates,
          t
        );

        setLoadingStates((prev) => ({ ...prev, uploadingImage: false }));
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
          phone: formData.phoneNumber,
        },
        language
      );

      if (!result.success) {
        showToast(
          "error",
          t.error || "خطأ",
          result.error || "فشل في تحديث الملف الشخصي"
        );
        return;
      }

      // Refresh user profile
      setLoadingStates((prev) => ({ ...prev, refreshing: true }));
      await refreshUserProfile(language);

      showToast(
        "success",
        t.profileUpdated || "تم التحديث",
        t.profileUpdatedMessage || "تم تحديث ملفك الشخصي بنجاح"
      );

      setTimeout(() => {
        replace("/Profile");
      }, 1500);
    } catch (error: any) {
      console.error("Save profile error:", error);
      showToast(
        "error",
        t.error || "خطأ",
        error.message || "حدث خلل، يرجى المحاولة مجدداً"
      );
    } finally {
      saveInProgressRef.current = false;
      setLoadingStates((prev) => ({
        ...prev,
        saving: false,
        uploadingImage: false,
        refreshing: false,
      }));
    }
  }, [
    formData,
    profileImage,
    updateProfile,
    refreshUserProfile,
    replace,
    t,
    validateForm,
    loadingStates.saving,
    user,
    language,
  ]);

  // Handle image change with enhanced validation
  const handleImageChange = useCallback(
    (image: ProfileImage | null) => {
      if (image) {
        // Check file size
        if (image.size && image.size > 5 * 1024 * 1024) {
          showToast(
            "error",
            t.fileTooLargeText || "حجم الملف كبير",
            t.fileTooLargeMessage || "يرجى اختيار صورة أصغر من 5 ميجابايت"
          );
          return;
        }

        // Check file type
        if ((image as any).type && !(image as any).type.startsWith("image/")) {
          showToast(
            "error",
            t.invalidFileType || "نوع ملف غير صالح",
            t.invalidFileTypeMessage || "يرجى اختيار صورة صالحة"
          );
          return;
        }
      }

      setProfileImage(image);
    },
    [t, showToast, setProfileImage]
  );

  // Loading state
  if (!user) return null;

  if (userLoading || (!user && userLoading !== false)) {
    return (
      <View style={styles.container}>
        <Header title={t.title || "تعديل الملف الشخصي"} />
        <ProfileSkeleton />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header title={t.title || "تعديل الملف الشخصي"} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileSection}>
          <ProfileImagePicker
            initialImageUri={user?.profile?.profile_image}
            onImageChange={handleImageChange}
            uploadingImage={loadingStates.uploadingImage}
            loadingText={t.selectingImage || "جاري اختيار الصورة"}
            permissionDeniedText={t.permissionDenied || "تم رفض الإذن"}
            permissionMessage={
              t.permissionMessage || "يرجى السماح بالوصول للصور"
            }
            fileTooLargeText={t.fileTooLarge || "حجم الملف كبير"}
            fileTooLargeMessage={
              t.fileTooLargeMessage || "يرجى اختيار صورة أصغر"
            }
            errorText={t.error || "خطأ"}
            cancelText={t.cancel || "إلغاء"}
            settingsText={t.settings || "الإعدادات"}
            changeProfilePictureLabel={
              t.changeProfilePicture || "تغيير صورة الملف الشخصي"
            }
            changeProfilePictureHint={
              t.changeProfilePictureHint || "اضغط لتغيير الصورة"
            }
            removeImageLabel={t.removeImage || "إزالة الصورة"}
          />
          <Text style={styles.userName}>{user?.name}</Text>
          {hasChanges && !loadingStates.saving && (
            <View style={styles.changesIndicator}>
              <View style={styles.changesIndicatorDot} />
              <Text style={styles.changesIndicatorText}>
                {t.unsavedChanges || "تغييرات غير محفوظة"}
              </Text>
            </View>
          )}
          {loadingStates.uploadingImage ? (
            <View style={styles.loadingIndicator}>
              <ActivityIndicator size="small" color="#FF9500" />
              <Text style={styles.loadingText}>
                {t.uploadingImage || "جاري رفع الصورة..."}
              </Text>
            </View>
          ) : loadingStates.saving ? (
            <View style={styles.loadingIndicator}>
              <ActivityIndicator size="small" color="#34C759" />
              <Text style={styles.loadingText}>
                {t.savingChanges || "جاري حفظ التغييرات..."}
              </Text>
            </View>
          ) : loadingStates.refreshing ? (
            <View style={styles.loadingIndicator}>
              <ActivityIndicator size="small" color="#007AFF" />
              <Text style={styles.loadingText}>
                {t.refreshingProfile || "جاري تحديث الملف الشخصي..."}
              </Text>
            </View>
          ) : null}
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

        <EnhancedSaveButton
          onPress={saveChanges}
          loading={loadingStates.saving}
          disabled={
            loadingStates.saving ||
            loadingStates.uploadingImage ||
            saveInProgressRef.current ||
            !hasChanges
          }
          title={t.save || "حفظ"}
          loadingTitle={t.savingChanges || "جاري الحفظ..."}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: verticalScale(20),
    backgroundColor: "#fff",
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
  changesIndicator: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: verticalScale(8),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(6),
    backgroundColor: "#FFF3CD",
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: "#FFEAA7",
  },
  changesIndicatorDot: {
    width: scale(6),
    height: scale(6),
    borderRadius: scale(3),
    backgroundColor: "#F39C12",
    marginRight: scale(6),
  },
  changesIndicatorText: {
    color: "#D68910",
    fontSize: responsiveFontSize(12),
    fontWeight: "500",
  },
  loadingIndicator: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: verticalScale(8),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(6),
    backgroundColor: "#F0F8FF",
    borderRadius: moderateScale(12),
    minHeight: verticalScale(32),
  },
  loadingText: {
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
});

export default EditProfile;
