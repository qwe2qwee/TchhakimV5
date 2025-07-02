import CustomButtonProfile from "@/components/EditPage/CustomButtonProfile";
import React from "react";
import { ActivityIndicator, StyleSheet } from "react-native";

interface Props {
  onPress: () => void;
  loading: boolean;
  disabled: boolean;
  title: string;
}

const SaveButton: React.FC<Props> = ({ onPress, loading, disabled, title }) => (
  <>
    <CustomButtonProfile
      handlePress={onPress}
      title={title}
      isLoading={loading}
      containerStyles={styles.saveButton}
      disabled={disabled}
    />
    {loading && (
      <ActivityIndicator size="large" color="#000" style={{ marginTop: 20 }} />
    )}
  </>
);

const styles = StyleSheet.create({
  saveButton: {
    marginTop: 32,
    marginBottom: 20,
    width: "75%",
    alignSelf: "center",
  },
});

export default SaveButton;
