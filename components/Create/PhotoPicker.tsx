import { photoPickerTranslations } from "@/constants/langs/CreateLang";
import {
  deleteFromE2,
  extractKeyFromUrl,
  uploadImageToCloud,
} from "@/lib/idriveE2Simple";
import { useAuthStore } from "@/stores/useAuthStore";
import { useCreateProductStore } from "@/stores/useCreatePorduct";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface PhotoPickerProps {
  language?: string;
  maxDescriptionPhotos?: number;
  cameraIcon?: any;
  deleteIcon?: any;
  style?: object;
  mainPhotoStyle?: object;
  descriptionPhotoStyle?: object;
  onPhotosChange?: (photoInfo: {
    mainPhoto: string;
    descriptionPhotos: string[];
    totalPhotos: number;
    hasMainPhoto: boolean;
    allPhotos: string[];
    isComplete: boolean;
  }) => void;
  folderPrefix?: string;
  disabled?: boolean;
}

interface UploadingState {
  isUploading: boolean;
  index?: number;
  type: "main" | "description";
}

const PhotoPicker = React.forwardRef<any, PhotoPickerProps>(
  (
    {
      language = "ar",
      maxDescriptionPhotos = 5,
      cameraIcon = require("../../assets/icons/camera1.png"),
      deleteIcon = require("../../assets/icons/bin1.png"),
      style = {},
      mainPhotoStyle = {},
      descriptionPhotoStyle = {},
      folderPrefix = "products/",
      disabled = false,
      onPhotosChange,
    },
    ref
  ) => {
    const {
      mainPhoto,
      descriptionPhotos,
      setField,
      setUploading,
      isUploadingImage,
    } = useCreateProductStore();

    const [isDeleting, setIsDeleting] = useState<boolean>(false);
    const [uploadingState, setUploadingState] = useState<UploadingState>({
      isUploading: false,
      type: "main",
    });
    const [sessionUploadedImages, setSessionUploadedImages] = useState<
      string[]
    >([]);
    const [permissionGranted, setPermissionGranted] = useState<boolean | null>(
      null
    );

    // Refs for cleanup
    const isMountedRef = useRef(true);
    const uploadAbortControllerRef = useRef<AbortController | null>(null);

    const lang = useAuthStore((state) => state.lang);
    const translations =
      photoPickerTranslations[lang] || photoPickerTranslations.ar;
    const isRTL = lang === "ar";

    // Screen dimensions for responsive design
    const { width: screenWidth } = Dimensions.get("window");
    const photoSize = Math.min(screenWidth * 0.4, 160);
    const descriptionPhotoSize = Math.min(screenWidth * 0.2, 80);

    // Cleanup on unmount
    useEffect(() => {
      return () => {
        isMountedRef.current = false;
        if (uploadAbortControllerRef.current) {
          uploadAbortControllerRef.current.abort();
        }
      };
    }, []);

    // Notify parent of photo changes
    useEffect(() => {
      if (onPhotosChange) {
        const totalPhotos = (mainPhoto ? 1 : 0) + descriptionPhotos.length;
        onPhotosChange({
          mainPhoto,
          descriptionPhotos,
          totalPhotos,
          hasMainPhoto: !!mainPhoto,
          allPhotos: mainPhoto
            ? [mainPhoto, ...descriptionPhotos]
            : descriptionPhotos,
          isComplete: !!mainPhoto && descriptionPhotos.length > 0,
        });
      }
    }, [mainPhoto, descriptionPhotos, onPhotosChange]);

    // RTL/LTR helper functions
    const getTextAlign = useCallback(() => (isRTL ? "right" : "left"), [isRTL]);
    const getFlexDirection = useCallback(
      () => (isRTL ? "row-reverse" : "row"),
      [isRTL]
    );
    const getMarginDirection = useCallback(
      () => (isRTL ? "ml-1" : "mr-1"),
      [isRTL]
    );
    const getPaddingDirection = useCallback(
      () => (isRTL ? { paddingRight: 4 } : { paddingLeft: 4 }),
      [isRTL]
    );
    const getItemMargin = useCallback(() => (isRTL ? "ml-3" : "mr-3"), [isRTL]);
    const getDeleteButtonPosition = useCallback(
      () => (isRTL ? { left: -1, top: -1 } : { right: -1, top: -1 }),
      [isRTL]
    );
    const getMainDeleteButtonPosition = useCallback(
      () => (isRTL ? "left-2" : "right-2"),
      [isRTL]
    );

    const requestPermissions = useCallback(async (): Promise<boolean> => {
      try {
        if (permissionGranted !== null) {
          return permissionGranted;
        }

        const { status } =
          await ImagePicker.requestMediaLibraryPermissionsAsync();
        const granted = status === "granted";
        setPermissionGranted(granted);

        if (!granted) {
          Alert.alert(
            translations.permissionRequired || "Permission required",
            translations.allowPhotosAccess ||
              "Please allow access to your photos",
            [
              { text: translations.cancel || "Cancel", style: "cancel" },
              {
                text: translations.settings || "Settings",
                onPress: () => {
                  if (Platform.OS === "ios") {
                    ImagePicker.requestMediaLibraryPermissionsAsync();
                  }
                },
              },
            ]
          );
        }

        return granted;
      } catch (error) {
        console.error("Permission request error:", error);
        return false;
      }
    }, [permissionGranted, translations]);

    const validateImageUri = useCallback((uri: string): boolean => {
      if (!uri || typeof uri !== "string") return false;
      const validProtocols = [
        "file://",
        "content://",
        "ph://",
        "assets-library://",
      ];
      return (
        validProtocols.some((protocol) => uri.startsWith(protocol)) ||
        uri.startsWith("http")
      );
    }, []);

    const pickImage = useCallback(
      async (isMainPhoto: boolean, replaceIndex?: number) => {
        if (disabled || !isMountedRef.current) return;

        // التحقق من الحد الأقصى لصور التفاصيل (فقط عند الإضافة الجديدة)
        if (
          !isMainPhoto &&
          typeof replaceIndex !== "number" &&
          descriptionPhotos.length >= maxDescriptionPhotos
        ) {
          Alert.alert("🚫", "لقد وصلت للحد الأقصى من الصور.");
          return;
        }

        try {
          const hasPermission = await requestPermissions();
          if (!hasPermission) return;

          // Cancel any ongoing upload
          if (uploadAbortControllerRef.current) {
            uploadAbortControllerRef.current.abort();
          }

          const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 0.8,
            allowsEditing: isMainPhoto,
            aspect: isMainPhoto ? [4, 3] : [16, 9],
            exif: false, // Reduce memory usage
            base64: false, // Don't include base64 to save memory
            allowsMultipleSelection: false,
          });

          if (
            !result.canceled &&
            result.assets?.[0]?.uri &&
            isMountedRef.current
          ) {
            const uri = result.assets[0].uri;
            if (validateImageUri(uri)) {
              await handleUpload(uri, isMainPhoto, replaceIndex);
            } else {
              throw new Error("Invalid image URI");
            }
          }
        } catch (error) {
          console.error("Image picker error:", error);
          if (isMountedRef.current) {
            Alert.alert(
              translations.error || "Error",
              translations.failedToPickImage || "Failed to pick image"
            );
          }
        }
      },
      [
        disabled,
        requestPermissions,
        validateImageUri,
        translations,
        descriptionPhotos.length,
        maxDescriptionPhotos,
      ]
    );

    const handleUpload = useCallback(
      async (uri: string, isMainPhoto: boolean, replaceIndex?: number) => {
        if (!isMountedRef.current) return;

        // Create abort controller for this upload
        uploadAbortControllerRef.current = new AbortController();

        setUploading(true);
        setUploadingState({
          isUploading: true,
          index: replaceIndex,
          type: isMainPhoto ? "main" : "description",
        });

        try {
          const imageUrl = await uploadImageToCloud(uri, folderPrefix);

          if (!isMountedRef.current) return;

          // Add to session tracking
          setSessionUploadedImages((prev) => [...prev, imageUrl]);

          // Update store based on upload type
          if (isMainPhoto) {
            // Store previous main photo for cleanup if needed
            const previousMainPhoto = mainPhoto;
            setField("mainPhoto", imageUrl);

            // Cleanup previous main photo if it exists and was uploaded in this session
            if (
              previousMainPhoto &&
              sessionUploadedImages.includes(previousMainPhoto)
            ) {
              try {
                const key = extractKeyFromUrl(previousMainPhoto);
                await deleteFromE2(key);
                setSessionUploadedImages((prev) =>
                  prev.filter((img) => img !== previousMainPhoto)
                );
              } catch (cleanupError) {
                console.warn(
                  "Failed to cleanup previous main photo:",
                  cleanupError
                );
              }
            }
          } else if (typeof replaceIndex === "number") {
            // استبدال صورة موجودة
            const newDescriptionPhotos = [...descriptionPhotos];
            const previousPhoto = newDescriptionPhotos[replaceIndex];
            newDescriptionPhotos[replaceIndex] = imageUrl;
            setField("descriptionPhotos", newDescriptionPhotos);

            // Cleanup replaced photo if it was uploaded in this session
            if (
              previousPhoto &&
              sessionUploadedImages.includes(previousPhoto)
            ) {
              try {
                const key = extractKeyFromUrl(previousPhoto);
                await deleteFromE2(key);
                setSessionUploadedImages((prev) =>
                  prev.filter((img) => img !== previousPhoto)
                );
              } catch (cleanupError) {
                console.warn("Failed to cleanup replaced photo:", cleanupError);
              }
            }
          } else {
            // إضافة صورة جديدة
            setField("descriptionPhotos", [...descriptionPhotos, imageUrl]);
          }
        } catch (error) {
          console.error("Upload error:", error);
          if (isMountedRef.current) {
            Alert.alert(
              translations.uploadFailed || "Upload Failed",
              translations.failedToUploadImage ||
                "Failed to upload image. Please try again.",
              [
                { text: translations.cancel || "Cancel", style: "cancel" },
                {
                  text: translations.retry || "Retry",
                  onPress: () => handleUpload(uri, isMainPhoto, replaceIndex),
                },
              ]
            );
          }
        } finally {
          if (isMountedRef.current) {
            setUploading(false);
            setUploadingState({ isUploading: false, type: "main" });
            uploadAbortControllerRef.current = null;
          }
        }
      },
      [
        mainPhoto,
        descriptionPhotos,
        sessionUploadedImages,
        folderPrefix,
        translations,
        setField,
        setUploading,
      ]
    );

    const deleteMainPhoto = useCallback(() => {
      if (disabled || !mainPhoto) return;

      Alert.alert(
        translations.deletePhoto || "Delete Photo",
        translations.confirmDelete ||
          "Are you sure you want to delete this photo?",
        [
          { text: translations.cancel || "Cancel", style: "cancel" },
          {
            text: translations.delete || "Delete",
            style: "destructive",
            onPress: async () => {
              setIsDeleting(true);
              try {
                setField("mainPhoto", "");
                // Note: We don't delete from cloud immediately as it might be used elsewhere
              } catch (error) {
                console.error("Error deleting main photo:", error);
              } finally {
                if (isMountedRef.current) {
                  setIsDeleting(false);
                }
              }
            },
          },
        ]
      );
    }, [disabled, mainPhoto, translations, setField]);

    const deleteDescriptionPhoto = useCallback(
      (index: number) => {
        if (disabled || index < 0 || index >= descriptionPhotos.length) return;

        Alert.alert(
          translations.deletePhoto || "Delete Photo",
          translations.confirmDelete ||
            "Are you sure you want to delete this photo?",
          [
            { text: translations.cancel || "Cancel", style: "cancel" },
            {
              text: translations.delete || "Delete",
              style: "destructive",
              onPress: async () => {
                setIsDeleting(true);
                try {
                  const newDescriptionPhotos = descriptionPhotos.filter(
                    (_, i) => i !== index
                  );
                  setField("descriptionPhotos", newDescriptionPhotos);
                } catch (error) {
                  console.error("Error deleting description photo:", error);
                } finally {
                  if (isMountedRef.current) {
                    setIsDeleting(false);
                  }
                }
              },
            },
          ]
        );
      },
      [disabled, descriptionPhotos, translations, setField]
    );

    const showMainPhotoActions = useCallback(() => {
      if (disabled) return;

      const actions = mainPhoto
        ? [
            {
              text: translations.changePhoto || "Change Photo",
              onPress: () => pickImage(true),
            },
            {
              text: translations.deletePhoto || "Delete Photo",
              style: "destructive" as const,
              onPress: deleteMainPhoto,
            },
            { text: translations.cancel || "Cancel", style: "cancel" as const },
          ]
        : [
            {
              text: translations.addMainPhoto || "Add Main Photo",
              onPress: () => pickImage(true),
            },
            { text: translations.cancel || "Cancel", style: "cancel" as const },
          ];

      Alert.alert(
        translations.addPhoto || "Add Photo",
        translations.chooseAction || "Choose an action",
        actions
      );
    }, [disabled, mainPhoto, translations, pickImage, deleteMainPhoto]);

    const showDescriptionPhotoActions = useCallback(
      (index: number) => {
        if (disabled || index < 0 || index >= descriptionPhotos.length) return;

        Alert.alert(
          translations.photoOptions || "Photo Options",
          translations.chooseAction || "Choose an action",
          [
            {
              text: translations.changePhoto || "Change Photo",
              onPress: () => pickImage(false, index),
            },
            {
              text: translations.deletePhoto || "Delete Photo",
              style: "destructive",
              onPress: () => deleteDescriptionPhoto(index),
            },
            { text: translations.cancel || "Cancel", style: "cancel" },
          ]
        );
      },
      [
        disabled,
        descriptionPhotos.length,
        translations,
        pickImage,
        deleteDescriptionPhoto,
      ]
    );

    const cleanupSessionImages = useCallback(async () => {
      const currentImages = mainPhoto
        ? [mainPhoto, ...descriptionPhotos]
        : descriptionPhotos;
      const imagesToCleanup = sessionUploadedImages.filter(
        (img) => !currentImages.includes(img)
      );

      if (imagesToCleanup.length > 0) {
        try {
          await Promise.allSettled(
            imagesToCleanup.map(async (imageUrl) => {
              const key = extractKeyFromUrl(imageUrl);
              return deleteFromE2(key);
            })
          );
          if (isMountedRef.current) {
            setSessionUploadedImages([]);
          }
        } catch (error) {
          console.error("Error during cleanup:", error);
        }
      }
    }, [sessionUploadedImages, mainPhoto, descriptionPhotos]);

    React.useImperativeHandle(
      ref,
      () => ({
        cleanupSessionImages,
        getPhotoCount: () => (mainPhoto ? 1 : 0) + descriptionPhotos.length,
        isUploading: uploadingState.isUploading || isUploadingImage,
      }),
      [
        cleanupSessionImages,
        mainPhoto,
        descriptionPhotos,
        uploadingState.isUploading,
        isUploadingImage,
      ]
    );

    const isMainPhotoUploading =
      uploadingState.isUploading && uploadingState.type === "main";
    const isAnyUploading =
      uploadingState.isUploading || isUploadingImage || isDeleting;

    return (
      <View style={[style, disabled && { opacity: 0.6 }]}>
        {/* Main Photo Section */}
        <View className="mb-8 items-center">
          <Text
            className="text-lg font-semibold text-gray-800 mb-4"
            style={{ textAlign: "center" }}
          >
            {translations.addPhoto || "Add Photo"}
          </Text>
          <TouchableOpacity
            onPress={showMainPhotoActions}
            disabled={disabled || isAnyUploading}
            className="relative overflow-hidden rounded-2xl shadow-lg"
            style={[{ width: photoSize, height: photoSize }, mainPhotoStyle]}
          >
            {mainPhoto ? (
              <>
                <Image
                  source={{ uri: mainPhoto }}
                  style={{ width: "100%", height: "100%" }}
                  contentFit="cover"
                  transition={300}
                  placeholder={{ blurhash: "L6PZfSi_.AyE_3t7t7R**0o#DgR4" }}
                  cachePolicy="memory-disk"
                  priority="high"
                />
                <LinearGradient
                  colors={["transparent", "rgba(0,0,0,0.4)"]}
                  className="absolute inset-0 justify-end items-center pb-3"
                >
                  <View className="bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">
                    <Text className="text-white text-xs font-medium">
                      {disabled
                        ? translations.disabled || "Disabled"
                        : translations.tapForOptions || "Tap for options"}
                    </Text>
                  </View>
                </LinearGradient>
                {!disabled && (
                  <TouchableOpacity
                    onPress={deleteMainPhoto}
                    className={`absolute top-2 ${getMainDeleteButtonPosition()} bg-red-500/80 p-2 rounded-full`}
                    disabled={isDeleting || isMainPhotoUploading}
                  >
                    <Image
                      source={deleteIcon}
                      style={{ width: 16, height: 16, tintColor: "white" }}
                      contentFit="contain"
                    />
                  </TouchableOpacity>
                )}
              </>
            ) : (
              <LinearGradient
                colors={
                  disabled
                    ? ["#d1d5db", "#9ca3af", "#6b7280"]
                    : ["#ff6b6b", "#ee5a52", "#f9856b"]
                }
                className="w-full h-full justify-center items-center"
              >
                <View className="items-center">
                  <View className="bg-white/20 p-3 rounded-full mb-3">
                    <Image
                      source={cameraIcon}
                      style={{ width: 32, height: 32, tintColor: "white" }}
                      contentFit="contain"
                    />
                  </View>
                  <Text className="text-white font-medium text-sm text-center">
                    {disabled
                      ? translations.disabled || "Disabled"
                      : translations.addMainPhoto || "Add Main Photo"}
                  </Text>
                </View>
              </LinearGradient>
            )}
            {(isMainPhotoUploading || (isDeleting && mainPhoto)) && (
              <View className="absolute inset-0 bg-black/50 justify-center items-center">
                <ActivityIndicator size="large" color="white" />
                <Text className="text-white text-xs mt-2 text-center px-2">
                  {isDeleting
                    ? translations.deletingImage || "Deleting..."
                    : translations.uploadingImage || "Uploading..."}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Description Photos Section */}
        <View className="mb-4">
          <Text
            className={`text-base font-medium text-gray-700 mb-3 ${getMarginDirection()}`}
            style={{ textAlign: getTextAlign() }}
          >
            {translations.additionalPhotos || "Additional Photos"} (
            {descriptionPhotos.length}/{maxDescriptionPhotos})
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={getPaddingDirection()}
            scrollEnabled={!disabled && !isAnyUploading}
          >
            {descriptionPhotos.map((photo, index) => (
              <View
                key={`desc-photo-${index}`}
                className={`relative ${getItemMargin()}`}
              >
                <TouchableOpacity
                  onPress={() => showDescriptionPhotoActions(index)}
                  disabled={disabled || isAnyUploading}
                  className="relative rounded-xl overflow-hidden shadow-md"
                  style={[
                    {
                      width: descriptionPhotoSize,
                      height: descriptionPhotoSize,
                    },
                    descriptionPhotoStyle,
                  ]}
                >
                  <Image
                    source={{ uri: photo }}
                    style={{ width: "100%", height: "100%" }}
                    contentFit="cover"
                    transition={200}
                    placeholder={{ blurhash: "L6PZfSi_.AyE_3t7t7R**0o#DgR4" }}
                    cachePolicy="memory-disk"
                  />
                  {uploadingState.isUploading &&
                    uploadingState.index === index &&
                    uploadingState.type === "description" && (
                      <View className="absolute inset-0 bg-black/50 justify-center items-center">
                        <ActivityIndicator size="small" color="white" />
                      </View>
                    )}
                  {!disabled && !isAnyUploading && (
                    <View className="absolute inset-0 bg-black/0 active:bg-black/20 justify-center items-center">
                      <View className="bg-white/80 px-2 py-1 rounded-full opacity-0 active:opacity-100">
                        <Text className="text-[10px] font-medium text-gray-800">
                          {translations.options || "Options"}
                        </Text>
                      </View>
                    </View>
                  )}
                </TouchableOpacity>
                {!disabled && (
                  <TouchableOpacity
                    onPress={() => deleteDescriptionPhoto(index)}
                    className="absolute bg-red-500 p-1 rounded-full shadow-md"
                    style={[{ top: -1 }, getDeleteButtonPosition()]}
                    disabled={isAnyUploading}
                  >
                    <Image
                      source={deleteIcon}
                      style={{ width: 12, height: 12, tintColor: "white" }}
                      contentFit="contain"
                    />
                  </TouchableOpacity>
                )}
              </View>
            ))}
            {!disabled && descriptionPhotos.length < maxDescriptionPhotos && (
              <TouchableOpacity
                onPress={() => pickImage(false)}
                disabled={isAnyUploading}
                className={`${getItemMargin()} rounded-xl overflow-hidden shadow-sm border-2 border-dashed border-gray-300`}
                style={[
                  { width: descriptionPhotoSize, height: descriptionPhotoSize },
                  descriptionPhotoStyle,
                ]}
              >
                <LinearGradient
                  colors={["#f8f9fa", "#e9ecef"]}
                  className="w-full h-full justify-center items-center"
                >
                  <View className="items-center">
                    <View className="bg-gray-400/20 p-2 rounded-full mb-1">
                      <Image
                        source={cameraIcon}
                        style={{ width: 16, height: 16, tintColor: "#6b7280" }}
                        contentFit="contain"
                      />
                    </View>
                    <Text className="text-gray-500 text-[9px] font-medium text-center px-1">
                      {translations.addDescriptionPhoto || "Add Photo"}
                    </Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>

        {/* Loading Indicator */}
        {isAnyUploading && (
          <View
            className="mt-4 p-3 bg-blue-50 rounded-lg items-center justify-center"
            style={{ flexDirection: getFlexDirection() }}
          >
            <ActivityIndicator size="small" color="#3b82f6" />
            <Text
              className={`text-blue-700 text-sm font-medium ${
                isRTL ? "mr-2" : "ml-2"
              }`}
              style={{ textAlign: getTextAlign() }}
            >
              {isDeleting
                ? translations.deletingImage || "Deleting..."
                : translations.uploadingImage || "Uploading..."}
            </Text>
          </View>
        )}
      </View>
    );
  }
);

PhotoPicker.displayName = "PhotoPicker";

export default PhotoPicker;
