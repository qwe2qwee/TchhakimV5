import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Modal from "react-native-modal";

interface ErrorModalProps {
  isVisible: boolean;
  onClose: () => void;
  errorMessage: string;
}

const CreateErrorModal: React.FC<ErrorModalProps> = ({
  isVisible,
  onClose,
  errorMessage,
}) => {
  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      animationIn="zoomIn"
      animationOut="zoomOut"
      backdropOpacity={0.6}
      useNativeDriver
    >
      <View style={styles.modalContainer}>
        <Text style={styles.title}>خطأ</Text>
        <Text style={styles.message}>{errorMessage}</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={onClose}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>حسناً</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#EF4444", // لون أحمر للخطأ
  },
  message: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
    color: "#333",
  },
  button: {
    backgroundColor: "#EF4444",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 30,
  },
  buttonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
  },
});

export default CreateErrorModal;
