import { photoPickerTranslations } from "@/constants/langs/CreateLang";
import {
  deleteFromE2,
  extractKeyFromUrl,
  uploadImageToCloud,
} from "@/lib/idriveE2Simple";
import { useAuthStore } from "@/stores/useAuthStore";
import { useCreateProductStore } from "@/stores/useCreatePorduct";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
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
    const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
    const [sessionUploadedImages, setSessionUploadedImages] = useState<
      string[]
    >([]);

    const lang = useAuthStore((state) => state.lang);
    const translations = photoPickerTranslations[lang];
    const isRTL = lang === "ar";

    // RTL/LTR helper functions
    const getTextAlign = () => (isRTL ? "right" : "left");
    const getFlexDirection = () => (isRTL ? "row-reverse" : "row");
    const getMarginDirection = () => (isRTL ? "ml-1" : "mr-1");
    const getScrollDirection = () => (isRTL ? "flex-row-reverse" : "flex-row");
    const getPaddingDirection = () =>
      isRTL ? { paddingRight: 4 } : { paddingLeft: 4 };
    const getItemMargin = () => (isRTL ? "ml-3" : "mr-3");
    const getDeleteButtonPosition = () =>
      isRTL ? { left: -1, top: -1 } : { right: -1, top: -1 };
    const getMainDeleteButtonPosition = () => (isRTL ? "left-2" : "right-2");

    const requestPermissions = async () => {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission required",
          "Please allow access to your photos"
        );
        return false;
      }
      return true;
    };

    const pickImage = async (isMainPhoto: boolean, replaceIndex?: number) => {
      if (disabled || !(await requestPermissions())) return;

      try {
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.8,
          allowsEditing: isMainPhoto,
          aspect: isMainPhoto ? [4, 3] : [16, 9],
        });

        if (!result.canceled && result.assets[0]) {
          await handleUpload(result.assets[0].uri, isMainPhoto, replaceIndex);
        }
      } catch (error) {
        console.error("Image picker error:", error);
        Alert.alert("Error", "Failed to pick image");
      }
    };

    const handleUpload = async (
      uri: string,
      isMainPhoto: boolean,
      replaceIndex?: number
    ) => {
      setUploading(true);
      if (typeof replaceIndex === "number") setUploadingIndex(replaceIndex);

      try {
        const imageUrl = await uploadImageToCloud(uri, folderPrefix);
        setSessionUploadedImages((prev) => [...prev, imageUrl]);

        if (isMainPhoto) {
          setField("mainPhoto", imageUrl);
        } else if (typeof replaceIndex === "number") {
          const newDescriptionPhotos = [...descriptionPhotos];
          newDescriptionPhotos[replaceIndex] = imageUrl;
          setField("descriptionPhotos", newDescriptionPhotos);
        } else {
          setField("descriptionPhotos", [...descriptionPhotos, imageUrl]);
        }
      } catch (error) {
        console.error("Upload error:", error);
        Alert.alert("Upload Failed", "Failed to upload image");
      } finally {
        setUploading(false);
        setUploadingIndex(null);
      }
    };

    const deleteMainPhoto = () => {
      if (disabled) return;

      Alert.alert(translations.deletePhoto, translations.confirmDelete, [
        { text: translations.cancel, style: "cancel" },
        {
          text: translations.delete,
          style: "destructive",
          onPress: async () => {
            setIsDeleting(true);
            try {
              setField("mainPhoto", "");
            } finally {
              setIsDeleting(false);
            }
          },
        },
      ]);
    };

    const deleteDescriptionPhoto = (index: number) => {
      if (disabled) return;

      Alert.alert(translations.deletePhoto, translations.confirmDelete, [
        { text: translations.cancel, style: "cancel" },
        {
          text: translations.delete,
          style: "destructive",
          onPress: async () => {
            setIsDeleting(true);
            try {
              const newDescriptionPhotos = descriptionPhotos.filter(
                (_, i) => i !== index
              );
              setField("descriptionPhotos", newDescriptionPhotos);
            } finally {
              setIsDeleting(false);
            }
          },
        },
      ]);
    };

    const showMainPhotoActions = () => {
      if (disabled) return;

      Alert.alert(
        translations.addPhoto,
        translations.chooseAction,
        mainPhoto
          ? [
              {
                text: translations.changePhoto,
                onPress: () => pickImage(true),
              },
              {
                text: translations.deletePhoto,
                style: "destructive",
                onPress: deleteMainPhoto,
              },
              { text: translations.cancel, style: "cancel" },
            ]
          : [
              {
                text: translations.addMainPhoto,
                onPress: () => pickImage(true),
              },
              { text: translations.cancel, style: "cancel" },
            ]
      );
    };

    const showDescriptionPhotoActions = (index: number) => {
      if (disabled) return;

      Alert.alert(translations.photoOptions, translations.chooseAction, [
        {
          text: translations.changePhoto,
          onPress: () => pickImage(false, index),
        },
        {
          text: translations.deletePhoto,
          style: "destructive",
          onPress: () => deleteDescriptionPhoto(index),
        },
        { text: translations.cancel, style: "cancel" },
      ]);
    };

    const cleanupSessionImages = async () => {
      const imagesToCleanup = sessionUploadedImages.filter((img) => {
        const currentImages = mainPhoto
          ? [mainPhoto, ...descriptionPhotos]
          : descriptionPhotos;
        return !currentImages.includes(img);
      });

      if (imagesToCleanup.length > 0) {
        try {
          await Promise.all(
            imagesToCleanup.map(async (imageUrl) => {
              try {
                const key = extractKeyFromUrl(imageUrl);
                await deleteFromE2(key);
              } catch (error) {
                console.warn(`Failed to cleanup image ${imageUrl}:`, error);
              }
            })
          );
          setSessionUploadedImages([]);
        } catch (error) {
          console.error("Error during cleanup:", error);
        }
      }
    };

    React.useImperativeHandle(ref, () => ({ cleanupSessionImages }), [
      sessionUploadedImages,
      mainPhoto,
      descriptionPhotos,
    ]);

    return (
      <View style={[style, disabled && { opacity: 0.6 }]}>
        {/* Main Photo Section */}
        <View className="mb-8 items-center">
          <Text
            className="text-lg font-semibold text-gray-800 mb-4"
            style={{ textAlign: "center" }}
          >
            {translations.addPhoto}
          </Text>
          <TouchableOpacity
            onPress={showMainPhotoActions}
            disabled={disabled || isUploadingImage || isDeleting}
            className="relative overflow-hidden rounded-2xl shadow-lg"
            style={[{ width: 160, height: 160 }, mainPhotoStyle]}
          >
            {mainPhoto ? (
              <>
                <Image
                  source={{ uri: mainPhoto }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
                <LinearGradient
                  colors={["transparent", "rgba(0,0,0,0.4)"]}
                  className="absolute inset-0 justify-end items-center pb-3"
                >
                  <View className="bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">
                    <Text className="text-white text-xs font-medium">
                      {disabled ? "Disabled" : translations.tapForOptions}
                    </Text>
                  </View>
                </LinearGradient>
                {!disabled && (
                  <TouchableOpacity
                    onPress={deleteMainPhoto}
                    className={`absolute top-2 ${getMainDeleteButtonPosition()} bg-red-500/80 p-2 rounded-full`}
                    disabled={isDeleting}
                  >
                    <Image
                      source={deleteIcon}
                      className="w-4 h-4"
                      tintColor="white"
                      resizeMode="contain"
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
                      className="w-8 h-8"
                      tintColor="white"
                      resizeMode="contain"
                    />
                  </View>
                  <Text className="text-white font-medium text-sm">
                    {disabled ? "Disabled" : translations.addMainPhoto}
                  </Text>
                </View>
              </LinearGradient>
            )}
            {(isUploadingImage || isDeleting) && (
              <View className="absolute inset-0 bg-black/50 justify-center items-center">
                <ActivityIndicator size="large" color="white" />
                <Text className="text-white text-xs mt-2">
                  {isDeleting
                    ? translations.deletingImage
                    : translations.uploadingImage}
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
            {translations.additionalPhotos} ({descriptionPhotos.length}/
            {maxDescriptionPhotos})
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={getPaddingDirection()}
            scrollEnabled={!disabled}
          >
            {descriptionPhotos.map((photo, index) => (
              <View key={index} className={`relative ${getItemMargin()}`}>
                <TouchableOpacity
                  onPress={() => showDescriptionPhotoActions(index)}
                  disabled={disabled || isUploadingImage || isDeleting}
                  className="relative rounded-xl overflow-hidden shadow-md"
                  style={[{ width: 80, height: 80 }, descriptionPhotoStyle]}
                >
                  <Image
                    source={{ uri: photo }}
                    className="w-full h-full"
                    resizeMode="cover"
                  />
                  {uploadingIndex === index && (
                    <View className="absolute inset-0 bg-black/50 justify-center items-center">
                      <ActivityIndicator size="small" color="white" />
                    </View>
                  )}
                  {!disabled && (
                    <View className="absolute inset-0 bg-black/0 active:bg-black/20 justify-center items-center">
                      <View className="bg-white/80 px-2 py-1 rounded-full opacity-0 active:opacity-100">
                        <Text className="text-[10px] font-medium text-gray-800">
                          {translations.options}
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
                    disabled={isDeleting || uploadingIndex === index}
                  >
                    <Image
                      source={deleteIcon}
                      className="w-3 h-3"
                      tintColor="white"
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                )}
              </View>
            ))}
            {!disabled && descriptionPhotos.length < maxDescriptionPhotos && (
              <TouchableOpacity
                onPress={() => pickImage(false)}
                disabled={isUploadingImage || isDeleting}
                className={`${getItemMargin()} rounded-xl overflow-hidden shadow-sm border-2 border-dashed border-gray-300`}
                style={[{ width: 80, height: 80 }, descriptionPhotoStyle]}
              >
                <LinearGradient
                  colors={["#f8f9fa", "#e9ecef"]}
                  className="w-full h-full justify-center items-center"
                >
                  <View className="items-center">
                    <View className="bg-gray-400/20 p-2 rounded-full mb-1">
                      <Image
                        source={cameraIcon}
                        className="w-4 h-4"
                        tintColor="#6b7280"
                        resizeMode="contain"
                      />
                    </View>
                    <Text className="text-gray-500 text-[9px] font-medium text-center px-1">
                      {translations.addDescriptionPhoto}
                    </Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>

        {(isUploadingImage || isDeleting) && (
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
                ? translations.deletingImage
                : translations.uploadingImage}
            </Text>
          </View>
        )}
      </View>
    );
  }
);

export default PhotoPicker;
