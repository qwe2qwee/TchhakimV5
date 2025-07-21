import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { Text, View } from "react-native";

import Header from "@/components/comon/Header";
import CustomPickerV2City from "@/components/Profile/CustomPickerV2City";
import CustomButton from "@/components/ui/CustomButton";
import { useToast } from "@/components/ui/toast/ToastContext";
import { chadCities } from "@/constants";
import { useAuth } from "@/hooks/useAuth";
import { useSafeNavigate } from "@/utils/useSafeNavigate";

// Consolidated language strings
const LANG_STRINGS = {
  ar: {
    headerTitle: "العنوان",
    error: "خطأ",
    selectCity: "الرجاء اختيار المدينة",
    cityPickerLabel: "اختر المدينة",

    successSaved: "تم الحفظ بنجاح",
    city: "المدينة",
    ok: "موافق",
    errorOccurred: "حدث خطأ",
    unknownError: "خطأ غير معروف",
    networkError: "خطأ في الشبكة",
    networkErrorMessage: "تحقق من اتصالك بالإنترنت وحاول مرة أخرى",
    selectCityPlaceholder: "اختر مدينتك",
    selectedCity: "المدينة المختارة:",
    saving: "جاري الحفظ...",
    save: "حفظ",
  },
  fr: {
    headerTitle: "Adresse",
    error: "Erreur",
    selectCity: "Veuillez sélectionner une ville.",
    successSaved: "Enregistré avec succès",
    city: "Ville",
    ok: "D'accord",
    errorOccurred: "Une erreur s'est produite",
    unknownError: "Erreur inconnue",
    cityPickerLabel: "Sélectionnez une ville",

    networkError: "Erreur réseau",
    networkErrorMessage: "Vérifiez votre connexion Internet et réessayez",
    selectCityPlaceholder: "Sélectionnez votre ville",
    selectedCity: "Ville sélectionnée:",
    saving: "Enregistrement...",
    save: "Enregistrer",
  },
  en: {
    headerTitle: "Address",
    error: "Error",
    selectCity: "Please select a city.",
    successSaved: "Successfully Saved",
    city: "City",
    ok: "OK",
    errorOccurred: "Error Occurred",
    unknownError: "Unknown error",
    networkError: "Network Error",
    cityPickerLabel: "Select City",

    networkErrorMessage: "Check your internet connection and try again",
    selectCityPlaceholder: "Select your city",
    selectedCity: "Selected City:",
    saving: "Saving...",
    save: "Save",
  },
};

const CityNeighborhoodPicker: React.FC = () => {
  const { user, lang, updateProfile } = useAuth();
  const { replace } = useSafeNavigate();

  const [selectedCity, setSelectedCity] = useState<string | null>(
    user?.profile?.city || null
  );
  const [isLoading, setIsLoading] = useState(false);
  const { showToast } = useToast();

  // Get current language strings
  const strings =
    LANG_STRINGS[lang as keyof typeof LANG_STRINGS] || LANG_STRINGS.en;

  // التحقق من وجود المستخدم
  useEffect(() => {
    if (!user) {
      replace("/(auth)");
    }
  }, [user]);

  if (!user) {
    return null;
  }

  const handleSave = async () => {
    if (!selectedCity) {
      showToast(strings.selectCity, "error");
      return;
    }

    setIsLoading(true);

    try {
      const result = await updateProfile({ city: selectedCity }, lang);

      if (result.success) {
        const selectedCityLabel =
          chadCities.find((city) => city.value === selectedCity)?.label[lang] ||
          selectedCity;
        showToast(`${strings.city}: ${selectedCityLabel}`, "success");
        // يمكنك إضافة navigation هنا لو تريد
        // router.back();
        router.back();
      } else {
        showToast(result.error || strings.unknownError, "error");
      }
    } catch (error) {
      console.error("Error updating city:", error);
      showToast(strings.networkErrorMessage, "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#f8f9fa" }}>
      <Header title={strings.headerTitle} disabled={isLoading} />

      <View style={{ flex: 1, paddingHorizontal: 20 }}>
        {/* City Picker */}
        <View className="my-4">
          <CustomPickerV2City
            label={strings.cityPickerLabel}
            items={chadCities}
            value={selectedCity}
            language={lang}
            onValueChange={(value) => setSelectedCity(value)}
            placeholder={{
              label: strings.selectCityPlaceholder,
              value: null,
            }}
          />
        </View>

        {/* Current Selection Display */}
        {selectedCity && (
          <View className="mb-4 p-3 bg-gray-50 rounded-lg">
            <Text className="text-sm text-gray-600 mb-1">
              {strings.selectedCity}
            </Text>
            <Text className="text-base font-medium text-gray-800">
              {chadCities.find((city) => city.value === selectedCity)?.label[
                lang
              ] || selectedCity}
            </Text>
          </View>
        )}

        {/* Save Button */}
        <CustomButton
          title={isLoading ? strings.saving : strings.save}
          handlePress={handleSave}
          containerStyles={`mx-auto ${
            !selectedCity || isLoading ? "opacity-50" : ""
          }`}
          isLoading={isLoading}
        />
      </View>
    </View>
  );
};

export default CityNeighborhoodPicker;
