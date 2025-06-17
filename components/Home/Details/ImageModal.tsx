import { ImageAt } from "@/components/ui/ImageAt";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Modal from "react-native-modal";

interface ImageModalProps {
  isVisible: boolean;
  imageUri: string | null;
  onClose: () => void;
  errorText?: string;
}

const ImageModal: React.FC<ImageModalProps> = ({
  isVisible,
  imageUri,
  onClose,
  errorText = "Image not available",
}) => {
  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      backdropOpacity={0.9}
      animationIn="zoomIn"
      animationOut="zoomOut"
      animationInTiming={300}
      animationOutTiming={300}
      backdropTransitionInTiming={300}
      backdropTransitionOutTiming={300}
      style={styles.modal}
      useNativeDriverForBackdrop={true}
      hideModalContentWhileAnimating={true}
    >
      <View style={styles.modalContent}>
        {imageUri ? (
          <ImageAt
            source={{ uri: imageUri }}
            style={styles.modalImage}
            contentFit="contain"
            placeholder={{ blurhash: "L6PZfSi_.AyE_3t7t7R**0o#DgR4" }}
            onError={() => console.error("Failed to load modal image")}
          />
        ) : (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{errorText}</Text>
          </View>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modal: {
    margin: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "90%",
    height: "70%",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 8,
  },
  modalImage: {
    width: "100%",
    height: "100%",
    borderRadius: 8,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    textAlign: "center",
    color: "#707070",
    fontSize: 16,
  },
});

export default ImageModal;
