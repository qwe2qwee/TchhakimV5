import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface GenderSelectionProps {
  onGenderChange: (gender: "male" | "female") => void;
  selectedGender: "male" | "female" | any;
  lang?: "ar" | "en" | "fr";
}

interface CustomButtonProps {
  title: string;
  selected: boolean;
  onPress: () => void;
}

const GenderSelection: React.FC<GenderSelectionProps> = ({
  onGenderChange,
  selectedGender,
  lang = "ar",
}) => {
  const CustomButton: React.FC<CustomButtonProps> = ({
    title,
    selected,
    onPress,
  }) => {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.7}
        className={`px-3 py-2 rounded-full mx-2 w-28 ${
          selected ? "bg-primary" : "bg-gray-200"
        }`}
      >
        <Text
          className={`text-center font-medium ${
            selected ? "text-white" : "text-black"
          }`}
        >
          {title}
        </Text>
      </TouchableOpacity>
    );
  };

  const genderLabels = {
    male: lang === "ar" ? "ذكر" : lang === "fr" ? "Homme" : "Male",
    female: lang === "ar" ? "أنثى" : lang === "fr" ? "Femme" : "Female",
  };

  const isRTL = lang === "ar";

  return (
    <View
      className={`flex flex-row justify-center gap-x-4 mt-4 mb-4 ${
        isRTL ? "flex-row-reverse" : ""
      }`}
    >
      <CustomButton
        title={genderLabels.male}
        selected={selectedGender === "male"}
        onPress={() => onGenderChange("male")}
      />
      <CustomButton
        title={genderLabels.female}
        selected={selectedGender === "female"}
        onPress={() => onGenderChange("female")}
      />
    </View>
  );
};

export default GenderSelection;
