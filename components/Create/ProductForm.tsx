import { ProductData, ProductFormProps, ValidationErrors } from "@/types";
import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { FormField } from "./FormField";

// Color scheme
const colors = {
  primary: "#FF6E4E",
  secondary: "#FFFFFF",
  textLight: "#707070",
  textDark: "#000000",
  textDark2: "#010035",
  bgcolor: "#FAFAFA",
  error: "#FF6E4E", // Using primary color for errors
  warning: "#FF8A65", // Lighter variant of primary
  border: "#E0E0E0",
  shadow: "#000000",
};

// Enhanced ProductForm Component
const ProductForm: React.FC<
  ProductFormProps & {
    onFieldChange?: (field: keyof ProductData, value: string) => void;
    disabled?: boolean;
  }
> = ({
  language,
  initialData = {},
  translations: t,
  onFieldChange,
  disabled = false,
}) => {
  const [formData, setFormData] = useState<ProductData>({
    name: initialData.name || "",
    description: initialData.description || "",
    price: initialData.price || "",
  });

  const [errors, setErrors] = useState<ValidationErrors>({});

  const isRTL = language === "ar";

  // Update form data when initialData changes
  useEffect(() => {
    setFormData({
      name: initialData.name || "",
      description: initialData.description || "",
      price: initialData.price || "",
    });
  }, [initialData]);

  // Update individual fields
  const updateField = (field: keyof ProductData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }

    // Notify parent component of field change
    if (onFieldChange) {
      onFieldChange(field, value);
    }
  };

  // Format price input
  const handlePriceChange = (value: string) => {
    // Allow only numbers and decimal point
    const cleanValue = value.replace(/[^0-9.]/g, "");

    // Prevent multiple decimal points
    const parts = cleanValue.split(".");
    if (parts.length > 2) {
      return;
    }
    updateField("price", cleanValue);
  };

  // External validation errors (from parent)
  const [externalErrors, setExternalErrors] = useState<ValidationErrors>({});

  // Method to set external validation errors
  const setValidationErrors = (validationErrors: ValidationErrors) => {
    setExternalErrors(validationErrors);
  };

  // Combine local and external errors
  const combinedErrors = { ...errors, ...externalErrors };

  return (
    <View style={styles.container}>
      {/* Form Header */}
      <View style={styles.header}>
        <View
          style={[
            styles.headerLine,
            { alignSelf: isRTL ? "flex-end" : "flex-start" },
          ]}
        />
      </View>

      {/* Form Fields */}
      <View style={styles.formContent}>
        {/* Product Name */}
        <FormField
          label={t.productName}
          language={language}
          type="t"
          value={formData.name}
          onChangeText={(value) => updateField("name", value)}
          placeholder={t.enterProductName}
          required
          error={combinedErrors.name}
          maxLength={100}
        />

        {/* Product Description */}
        <FormField
          label={t.productDescription}
          value={formData.description}
          onChangeText={(value) => updateField("description", value)}
          language={language}
          type="t"
          placeholder={t.enterDescription}
          multiline
          required
          error={combinedErrors.description}
          maxLength={500}
        />

        {/* Product Price */}
        <FormField
          label={t.productPrice}
          value={formData.price}
          type="n"
          language={language}
          onChangeText={handlePriceChange}
          placeholder={t.enterPrice}
          required
          error={combinedErrors.price}
          maxLength={15}
        />
      </View>
      {/* <ClassifiedAdForm /> */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgcolor,
    paddingHorizontal: 16,
    paddingVertical: 20,
  },

  header: {
    marginBottom: 24,
  },
  headerLine: {
    width: 40,
    height: 4,
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  formContent: {
    flex: 1,
  },
});

export default ProductForm;
