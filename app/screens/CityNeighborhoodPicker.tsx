import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import NavTop from "@/components/Products/NavTop";
import CustomPickerV2City from "@/components/Profile/CustomPickerV2City";
import CustomButton from "@/components/ui/CustomButton";
import { chadCities } from "@/constants";
import { translationCreate } from "@/constants/lang";
import { useAuthStore } from "@/stores/useAuthStore"; // تأكد من المسار الصحيح

const CityNeighborhoodPicker: React.FC = () => {
  const { lang, user, updateProfile } = useAuthStore();

  const [selectedCity, setSelectedCity] = useState<string | null>(
    user?.profile?.city || null
  );
  const [isLoading, setIsLoading] = useState(false);

  // التحقق من وجود المستخدم
  useEffect(() => {
    if (!user) {
      router.replace("/(auth)");
    }
  }, [user]);

  if (!user) {
    return null;
  }

  const t = translationCreate[lang];

  const handleSave = async () => {
    if (!selectedCity) {
      Alert.alert(
        lang === "ar" ? "خطأ" : lang === "fr" ? "Erreur" : "Error",
        lang === "ar"
          ? "الرجاء اختيار المدينة"
          : lang === "fr"
          ? "Veuillez sélectionner une ville."
          : "Please select a city."
      );
      return;
    }

    setIsLoading(true);

    try {
      const result = await updateProfile({ city: selectedCity });

      if (result.success) {
        Alert.alert(
          lang === "ar"
            ? "تم الحفظ بنجاح"
            : lang === "fr"
            ? "Enregistré avec succès"
            : "Successfully Saved",
          `${lang === "ar" ? "المدينة" : lang === "fr" ? "Ville" : "City"}: ${
            // البحث عن اسم المدينة بالغة المحددة
            chadCities.find((city) => city.value === selectedCity)?.label[
              lang
            ] || selectedCity
          }`,
          [
            {
              text: lang === "ar" ? "موافق" : lang === "fr" ? "D'accord" : "OK",
              onPress: () => {
                // يمكنك إضافة navigation هنا لو تريد
                // router.back();
              },
            },
          ]
        );
      } else {
        Alert.alert(
          lang === "ar"
            ? "حدث خطأ"
            : lang === "fr"
            ? "Une erreur s'est produite"
            : "Error Occurred",
          result.error ||
            (lang === "ar"
              ? "خطأ غير معروف"
              : lang === "fr"
              ? "Erreur inconnue"
              : "Unknown error")
        );
      }
    } catch (error) {
      console.error("Error updating city:", error);
      Alert.alert(
        lang === "ar"
          ? "خطأ في الشبكة"
          : lang === "fr"
          ? "Erreur réseau"
          : "Network Error",
        lang === "ar"
          ? "تحقق من اتصالك بالإنترنت وحاول مرة أخرى"
          : lang === "fr"
          ? "Vérifiez votre connexion Internet et réessayez"
          : "Check your internet connection and try again"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-bgcolor">
      <View style={{ paddingHorizontal: 20 }}>
        <NavTop
          title={
            lang === "ar" ? "العنوان" : lang === "fr" ? "Adresse" : "Address"
          }
        />

        {/* City Picker */}
        <View className="my-4">
          <CustomPickerV2City
            label={t.cityPickerLabel}
            items={chadCities}
            value={selectedCity}
            language={lang}
            onValueChange={(value) => setSelectedCity(value)}
            placeholder={{
              label:
                lang === "ar"
                  ? "اختر مدينتك"
                  : lang === "fr"
                  ? "Sélectionnez votre ville"
                  : "Select your city",
              value: null,
            }}
          />
        </View>

        {/* Current Selection Display */}
        {selectedCity && (
          <View className="mb-4 p-3 bg-gray-50 rounded-lg">
            <Text className="text-sm text-gray-600 mb-1">
              {lang === "ar"
                ? "المدينة المختارة:"
                : lang === "fr"
                ? "Ville sélectionnée:"
                : "Selected City:"}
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
          title={
            isLoading
              ? lang === "ar"
                ? "جاري الحفظ..."
                : lang === "fr"
                ? "Enregistrement..."
                : "Saving..."
              : lang === "ar"
              ? "حفظ"
              : lang === "fr"
              ? "Enregistrer"
              : "Save"
          }
          handlePress={handleSave}
          containerStyles={`mx-auto ${
            !selectedCity || isLoading ? "opacity-50" : ""
          }`}
          isLoading={isLoading}
        />

        {/* Loading Indicator */}
        {isLoading && (
          <View className="mt-4 items-center">
            <ActivityIndicator size="small" color="#007AFF" />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

export default CityNeighborhoodPicker;
