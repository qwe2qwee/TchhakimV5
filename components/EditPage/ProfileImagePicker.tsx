import { icons } from "@/constants";
import { ProfileImage } from "@/types";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { ImageSkeleton } from "../Profile/ImageSkeleton";

interface Props {
  initialImageUri?: string;
  onImageChange: (image: ProfileImage | null) => void;
  uploadingImage: boolean;
  loadingText: string;
  permissionDeniedText: string;
  permissionMessage: string;
  fileTooLargeText: string;
  fileTooLargeMessage: string;
  errorText: string;
  cancelText: string;
  settingsText: string;
  changeProfilePictureLabel: string;
  changeProfilePictureHint: string;
  removeImageLabel: string;
  confirmRemoveText?: string;
  confirmRemoveMessage?: string;
}

const ProfileImagePicker: React.FC<Props> = ({
  initialImageUri,
  onImageChange,
  uploadingImage,
  loadingText,
  permissionDeniedText,
  permissionMessage,
  fileTooLargeText,
  fileTooLargeMessage,
  errorText,
  cancelText,
  settingsText,
  changeProfilePictureLabel,
  changeProfilePictureHint,
  removeImageLabel,
  confirmRemoveText = "Remove Image",
  confirmRemoveMessage = "Are you sure you want to remove this image?",
}) => {
  const [profileImage, setProfileImage] = useState<ProfileImage | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    // Set initial image as profileImage state if given
    if (initialImageUri) {
      setProfileImage({
        uri: initialImageUri,
        mimeType: "image/jpeg",
        name: "initial",
        size: 0,
      });
    }
  }, [initialImageUri]);

  const pickImage = async () => {
    if (isProcessing) return;

    setIsProcessing(true);
    try {
      // Check permissions using hook method (recommended)
      const { status, canAskAgain } =
        await ImagePicker.getMediaLibraryPermissionsAsync();

      if (status !== "granted") {
        const permissionResult =
          await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permissionResult.granted) {
          const buttons: Array<{
            text: string;
            style?: "cancel";
            onPress?: () => void;
          }> = [{ text: cancelText, style: "cancel" }];

          if (canAskAgain) {
            buttons.push({
              text: settingsText,
              onPress: () => Linking.openSettings(),
            });
          }

          Alert.alert(permissionDeniedText, permissionMessage, buttons);
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: "images", // هذا صحيح حسب الدوكس
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        allowsMultipleSelection: false,
        exif: false, // تحسين الأداء
      });

      // تحقق محسن من النتيجة
      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      const selectedImage = result.assets[0];

      // تحقق من حجم الملف (مع معالجة null)
      const fileSize = selectedImage.fileSize || 0;
      if (fileSize > 5 * 1024 * 1024) {
        Alert.alert(fileTooLargeText, fileTooLargeMessage);
        return;
      }

      // إنشاء كائن الصورة مع معالجة القيم المحتملة null
      const newImage: ProfileImage = {
        uri: selectedImage.uri,
        mimeType: selectedImage.mimeType || "image/jpeg",
        name: selectedImage.fileName || `profile_${Date.now()}.jpg`,
        size: fileSize,
      };

      setProfileImage(newImage);
      onImageChange(newImage);
    } catch (error) {
      console.error("Image picker error:", error);
      Alert.alert(errorText, "Failed to select image. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const removeImage = () => {
    if (uploadingImage) return;

    Alert.alert(confirmRemoveText, confirmRemoveMessage, [
      { text: cancelText, style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => {
          setProfileImage(null);
          onImageChange(null);
        },
      },
    ]);
  };

  const imageSource = (profileImage?.uri || initialImageUri) ?? undefined;
  const isValidUri =
    typeof imageSource === "string" &&
    (imageSource.startsWith("http") || imageSource.startsWith("file://"));

  return (
    <View style={styles.profileImageContainer}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={pickImage}
        style={[
          styles.profileImageWrapper,
          (uploadingImage || isProcessing) && styles.disabledWrapper,
        ]}
        accessible={true}
        accessibilityLabel={changeProfilePictureLabel}
        accessibilityHint={changeProfilePictureHint}
        disabled={uploadingImage || isProcessing}
      >
        <View style={styles.cameraIconWrapper}>
          <Image source={icons.profileCam} style={styles.cameraIcon} />
        </View>

        {uploadingImage || isProcessing ? (
          <ImageSkeleton size={96} />
        ) : (
          <Image
            source={
              isValidUri
                ? { uri: imageSource }
                : require("@/assets/icons/lprofile.png")
            }
            style={styles.profileImage}
            placeholder={require("@/assets/icons/lprofile.png")}
          />
        )}
      </TouchableOpacity>

      {profileImage && !uploadingImage && !isProcessing && (
        <TouchableOpacity
          style={styles.removeImageButton}
          onPress={removeImage}
          accessible={true}
          accessibilityLabel={removeImageLabel}
        >
          <Text style={styles.removeImageText}>✕</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  profileImageContainer: { position: "relative", marginBottom: 8 },
  profileImageWrapper: {
    width: 96,
    height: 96,
    borderRadius: 48,
    overflow: "hidden",
  },
  disabledWrapper: {
    opacity: 0.6,
  },

  cameraIconWrapper: {
    position: "absolute",
    bottom: 4,
    left: 4,
    zIndex: 30,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 12,
    padding: 2,
  },
  cameraIcon: {
    width: 20,
    height: 20,
    resizeMode: "contain",
    tintColor: "#fff",
  },
  profileImage: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#f0f0f0",
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.7)",
    borderRadius: 48,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#fff",
    fontSize: 10,
    marginTop: 4,
    textAlign: "center",
  },
  removeImageButton: {
    display: "none",
    position: "absolute",
    top: -8,
    right: -8,
    backgroundColor: "#ff4444",
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  removeImageText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
    lineHeight: 14,
  },
});

export default ProfileImagePicker;
