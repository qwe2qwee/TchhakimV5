// 🗂️ 4. components/EditPage/EnhancedSaveButton.tsx
import { isSmallDevice, scale, verticalScale } from "@/utils/responsive";
import React from "react";
import { StyleSheet, View } from "react-native";
import SaveButton from "./SaveButton";

interface EnhancedSaveButtonProps {
  onPress: () => void;
  loading: boolean;
  disabled: boolean;
  title: string;
  loadingTitle: string;
}

const EnhancedSaveButton: React.FC<EnhancedSaveButtonProps> = ({
  onPress,
  loading,
  disabled,
  title,
  loadingTitle,
}) => {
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
  saveButtonContainer: {
    paddingHorizontal: scale(isSmallDevice ? 12 : 20),
    paddingVertical: verticalScale(isSmallDevice ? 15 : 20),
    paddingBottom: verticalScale(isSmallDevice ? 20 : 30),
  },
});

export default EnhancedSaveButton;
