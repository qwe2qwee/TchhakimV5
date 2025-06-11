import { photoPickerTranslations } from "@/constants/langs/CreateLang";
import {
  deleteFromE2,
  extractKeyFromUrl,
  uploadImageToCloud,
} from "@/lib/idriveE2Simple";
import { useAuthStore } from "@/stores/useAuthStore";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const PhotoPicker = ({
  initialMainPhoto = "",
  initialDescriptionPhotos = [],
  language = "ar",
  maxDescriptionPhotos = 5,
  cameraIcon = require("../../assets/icons/camera1.png"),
  deleteIcon = require("../../assets/icons/bin1.png"),
  style = {},
  mainPhotoStyle = {},
  descriptionPhotoStyle = {},
  folderPrefix = "products/",
  onPhotosChange,
}) => {
  const [mainPhoto, setMainPhoto] = useState(initialMainPhoto);
  const [descriptionPhotos, setDescriptionPhotos] = useState<string[]>(
    initialDescriptionPhotos
  );
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
  const lang = useAuthStore((state) => state.lang);

  // Notify parent immediately when component mounts with initial values
  useEffect(() => {
    notifyParent(mainPhoto, descriptionPhotos);
  }, []); // Only run on mount

  // Also notify parent whenever photos change
  useEffect(() => {
    notifyParent(mainPhoto, descriptionPhotos);
  }, [mainPhoto, descriptionPhotos]);

  // Request permissions
  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission required", "Please allow access to your photos");
      return false;
    }
    return true;
  };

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

  // Enhanced notify parent function with more details
  const notifyParent = (
    newMainPhoto: string,
    newDescriptionPhotos: string[]
  ) => {
    if (onPhotosChange) {
      onPhotosChange({
        mainPhoto: newMainPhoto,
        descriptionPhotos: newDescriptionPhotos,
        // Additional useful information for parent
        totalPhotos: (newMainPhoto ? 1 : 0) + newDescriptionPhotos.length,
        hasMainPhoto: !!newMainPhoto,
        allPhotos: newMainPhoto
          ? [newMainPhoto, ...newDescriptionPhotos]
          : newDescriptionPhotos,
        isComplete: !!newMainPhoto && newDescriptionPhotos.length > 0,
      });
    }
  };

  // Handle image selection
  const pickImage = async (isMainPhoto: boolean, replaceIndex?: number) => {
    if (!(await requestPermissions())) return;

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

  // Upload image to IDrive E2
  const handleUpload = async (
    uri: string,
    isMainPhoto: boolean,
    replaceIndex?: number
  ) => {
    setIsUploading(true);
    if (typeof replaceIndex === "number") {
      setUploadingIndex(replaceIndex);
    }

    try {
      const imageUrl = await uploadImageToCloud(uri, folderPrefix);

      if (isMainPhoto) {
        // Delete old main photo if exists
        if (mainPhoto) {
          try {
            const key = extractKeyFromUrl(mainPhoto);
            await deleteFromE2(key);
          } catch (deleteError) {
            console.warn("Failed to delete old main photo:", deleteError);
          }
        }
        setMainPhoto(imageUrl);
        // notifyParent will be called automatically by useEffect
      } else if (typeof replaceIndex === "number") {
        // Replace existing description photo
        const oldPhoto = descriptionPhotos[replaceIndex];
        if (oldPhoto) {
          try {
            const key = extractKeyFromUrl(oldPhoto);
            await deleteFromE2(key);
          } catch (deleteError) {
            console.warn("Failed to delete old photo:", deleteError);
          }
        }

        const newDescriptionPhotos = descriptionPhotos.map((photo, i) =>
          i === replaceIndex ? imageUrl : photo
        );
        setDescriptionPhotos(newDescriptionPhotos);
        // notifyParent will be called automatically by useEffect
      } else {
        // Add new description photo
        const newDescriptionPhotos = [...descriptionPhotos, imageUrl];
        setDescriptionPhotos(newDescriptionPhotos);
        // notifyParent will be called automatically by useEffect
      }
    } catch (error) {
      console.error("Upload error:", error);
      Alert.alert("Upload Failed", "Failed to upload image");
    } finally {
      setIsUploading(false);
      setUploadingIndex(null);
    }
  };

  // Delete main photo
  const deleteMainPhoto = () => {
    Alert.alert(translations.deletePhoto, translations.confirmDelete, [
      { text: translations.cancel, style: "cancel" },
      {
        text: translations.delete,
        style: "destructive",
        onPress: async () => {
          if (mainPhoto) {
            setIsDeleting(true);
            try {
              const key = extractKeyFromUrl(mainPhoto);
              await deleteFromE2(key);
              setMainPhoto("");
              // notifyParent will be called automatically by useEffect
            } catch (error) {
              console.error("Delete error:", error);
              Alert.alert("Error", "Failed to delete image");
            } finally {
              setIsDeleting(false);
            }
          }
        },
      },
    ]);
  };

  // Delete description photo
  const deleteDescriptionPhoto = (index: number) => {
    Alert.alert(translations.deletePhoto, translations.confirmDelete, [
      { text: translations.cancel, style: "cancel" },
      {
        text: translations.delete,
        style: "destructive",
        onPress: async () => {
          const photoToDelete = descriptionPhotos[index];
          if (photoToDelete) {
            setIsDeleting(true);
            try {
              const key = extractKeyFromUrl(photoToDelete);
              await deleteFromE2(key);
              const newDescriptionPhotos = descriptionPhotos.filter(
                (_, i) => i !== index
              );
              setDescriptionPhotos(newDescriptionPhotos);
              // notifyParent will be called automatically by useEffect
            } catch (error) {
              console.error("Delete error:", error);
              Alert.alert("Error", "Failed to delete image");
            } finally {
              setIsDeleting(false);
            }
          }
        },
      },
    ]);
  };

  // Show action sheet for main photo
  const showMainPhotoActions = () => {
    Alert.alert(
      translations.addPhoto,
      translations.chooseAction,
      mainPhoto
        ? [
            { text: translations.changePhoto, onPress: () => pickImage(true) },
            {
              text: translations.deletePhoto,
              style: "destructive",
              onPress: deleteMainPhoto,
            },
            { text: translations.cancel, style: "cancel" },
          ]
        : [
            { text: translations.addMainPhoto, onPress: () => pickImage(true) },
            { text: translations.cancel, style: "cancel" },
          ]
    );
  };

  // Show action sheet for description photo
  const showDescriptionPhotoActions = (index: number) => {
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

  return (
    <View style={style}>
      {/* Main Photo Section - Always Centered */}
      <View className="mb-8 items-center">
        <Text
          className="text-lg font-semibold text-gray-800 mb-4"
          style={{ textAlign: "center" }}
        >
          {translations.addPhoto}
        </Text>
        <TouchableOpacity
          onPress={showMainPhotoActions}
          disabled={isUploading || isDeleting}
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
                    {translations.tapForOptions}
                  </Text>
                </View>
              </LinearGradient>
              {/* Delete button overlay - position based on language */}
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
            </>
          ) : (
            <LinearGradient
              colors={["#ff6b6b", "#ee5a52", "#f9856b"]}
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
                  {translations.addMainPhoto}
                </Text>
              </View>
            </LinearGradient>
          )}

          {/* Loading overlay */}
          {(isUploading || isDeleting) && (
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

      {/* Description Photos Section - RTL/LTR Responsive */}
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
        >
          {descriptionPhotos.map((photo, index) => (
            <View key={index} className={`relative ${getItemMargin()}`}>
              <TouchableOpacity
                onPress={() => showDescriptionPhotoActions(index)}
                disabled={isUploading || isDeleting}
                className="relative rounded-xl overflow-hidden shadow-md"
                style={[{ width: 80, height: 80 }, descriptionPhotoStyle]}
              >
                <Image
                  source={{ uri: photo }}
                  className="w-full h-full"
                  resizeMode="cover"
                />

                {/* Loading overlay for specific photo */}
                {uploadingIndex === index && (
                  <View className="absolute inset-0 bg-black/50 justify-center items-center">
                    <ActivityIndicator size="small" color="white" />
                  </View>
                )}

                {/* Overlay with options hint */}
                <View className="absolute inset-0 bg-black/0 active:bg-black/20 justify-center items-center">
                  <View className="bg-white/80 px-2 py-1 rounded-full opacity-0 active:opacity-100">
                    <Text className="text-[10px] font-medium text-gray-800">
                      {translations.options}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>

              {/* Delete button overlay - position based on language */}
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
            </View>
          ))}

          {/* Add new photo button */}
          {descriptionPhotos.length < maxDescriptionPhotos && (
            <TouchableOpacity
              onPress={() => pickImage(false)}
              disabled={isUploading || isDeleting}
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

      {/* Status indicator - RTL/LTR Responsive */}
      {(isUploading || isDeleting) && (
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
};

export default PhotoPicker;
