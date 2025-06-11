import React, { useState } from "react";
import {
  Alert,
  Animated,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type Language = "ar" | "en" | "fr";

interface ProductData {
  name: string;
  description: string;
  price: string;
}

interface ValidationErrors {
  name?: string;
  description?: string;
  price?: string;
}

interface ProductFormProps {
  language: Language;
  initialData?: Partial<ProductData>;
  onSave: (data: ProductData) => void;
  onCancel?: () => void;
  translations: {
    productName: string;
    enterProductName: string;
    productDescription: string;
    enterDescription: string;
    productPrice: string;
    enterPrice: string;
    save: string;
    cancel: string;
    clear: string;
    // Validation messages
    nameRequired: string;
    descriptionRequired: string;
    priceRequired: string;
    priceInvalid: string;
    nameMinLength: string;
    descriptionMinLength: string;
  };
  saveButtonColor?: string;
  showClearButton?: boolean;
  showCancelButton?: boolean;
  disabled?: boolean;
}

// Individual FormField Component
interface FormFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  type: "n" | "t";
  placeholder?: string;
  multiline?: boolean;
  language: Language;
  error?: string;
  required?: boolean;
  maxLength?: number;
  onFocus?: () => void;
  onBlur?: () => void;
}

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

const FormField: React.FC<FormFieldProps> = ({
  label,
  value,
  onChangeText,
  type,
  placeholder = "",
  multiline = false,
  language,
  error,
  required = false,
  maxLength,
  onFocus,
  onBlur,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [animatedValue] = useState(new Animated.Value(0));

  const getDefaultMaxLength = () => {
    if (maxLength) return maxLength;
    return type === "n" ? 15 : multiline ? 500 : 100;
  };

  const inputMaxLength = getDefaultMaxLength();

  const handleFocus = () => {
    setIsFocused(true);
    Animated.timing(animatedValue, {
      toValue: 1,
      duration: 200,
      useNativeDriver: false,
    }).start();
    onFocus?.();
  };

  const handleBlur = () => {
    setIsFocused(false);
    Animated.timing(animatedValue, {
      toValue: 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
    onBlur?.();
  };

  const getTextAlign = () => (language === "ar" ? "right" : "left");
  const isRTL = language === "ar";

  const animatedBorderColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.border, error ? colors.error : colors.primary],
  });

  return (
    <View style={styles.fieldContainer}>
      {/* Label */}
      <View
        style={[
          styles.labelContainer,
          { alignItems: isRTL ? "flex-end" : "flex-start" },
        ]}
      >
        <Text
          style={[
            styles.label,
            { textAlign: getTextAlign() },
            error && styles.labelError,
            isFocused && styles.labelFocused,
          ]}
        >
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Text>
      </View>

      {/* Input Container */}
      <Animated.View
        style={[
          styles.inputContainer,
          {
            borderColor: animatedBorderColor,
            borderWidth: isFocused || error ? 2 : 1,
          },
          multiline && styles.multilineContainer,
          error && styles.errorContainer,
          isFocused && styles.focusedContainer,
        ]}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          placeholderTextColor={colors.textLight}
          keyboardType={type === "n" ? "numeric" : "default"}
          maxLength={inputMaxLength}
          multiline={multiline}
          style={[
            styles.input,
            { textAlign: getTextAlign() },
            multiline && styles.multilineInput,
          ]}
          textAlignVertical={multiline ? "top" : "center"}
        />
      </Animated.View>

      {/* Character Count */}
      {multiline && (
        <View
          style={[
            styles.helperContainer,
            { alignItems: isRTL ? "flex-end" : "flex-start" },
          ]}
        >
          <Text
            style={[
              styles.characterCount,
              value.length > inputMaxLength * 0.9 &&
                styles.characterCountWarning,
              value.length === inputMaxLength && styles.characterCountError,
            ]}
          >
            {value.length}/{inputMaxLength}
          </Text>
        </View>
      )}

      {/* Error Message */}
      {error && (
        <View
          style={[
            styles.helperContainer,
            { alignItems: isRTL ? "flex-end" : "flex-start" },
          ]}
        >
          <Text style={[styles.errorText, { textAlign: getTextAlign() }]}>
            {error}
          </Text>
        </View>
      )}
    </View>
  );
};

// Main ProductForm Component
const ProductForm: React.FC<ProductFormProps> = ({
  language,
  initialData = {},
  onSave,
  onCancel,
  translations: t,
  saveButtonColor = colors.primary,
  showClearButton = true,
  showCancelButton = true,
  disabled = false,
}) => {
  const [formData, setFormData] = useState<ProductData>({
    name: initialData.name || "",
    description: initialData.description || "",
    price: initialData.price || "",
  });

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isValidating, setIsValidating] = useState(false);

  const isRTL = language === "ar";

  // Validation function
  const validateForm = (): boolean => {
    const newErrors: ValidationErrors = {};

    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = t.nameRequired;
    } else if (formData.name.trim().length < 2) {
      newErrors.name = t.nameMinLength;
    }

    // Description validation
    if (!formData.description.trim()) {
      newErrors.description = t.descriptionRequired;
    } else if (formData.description.trim().length < 10) {
      newErrors.description = t.descriptionMinLength;
    }

    // Price validation
    if (!formData.price.trim()) {
      newErrors.price = t.priceRequired;
    } else {
      const priceNum = parseFloat(formData.price);
      if (isNaN(priceNum) || priceNum <= 0) {
        newErrors.price = t.priceInvalid;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSave = () => {
    setIsValidating(true);

    if (validateForm()) {
      onSave(formData);
    }

    setTimeout(() => setIsValidating(false), 100);
  };

  // Handle clear form
  const handleClear = () => {
    Alert.alert("Clear Form", "Are you sure you want to clear all fields?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear",
        style: "destructive",
        onPress: () => {
          setFormData({ name: "", description: "", price: "" });
          setErrors({});
        },
      },
    ]);
  };

  // Update individual fields
  const updateField = (field: keyof ProductData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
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

  // Check if form is complete
  const isFormComplete =
    formData.name.trim() &&
    formData.description.trim() &&
    formData.price.trim();
  const hasErrors = Object.keys(errors).length > 0;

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
          error={errors.name}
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
          error={errors.description}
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
          error={errors.price}
          maxLength={15}
        />
      </View>

      {/* Action Buttons */}
      <View
        style={[styles.buttonContainer, isRTL && styles.buttonContainerRTL]}
      >
        {/* Save Button */}
        <TouchableOpacity
          style={[
            styles.saveButton,
            { backgroundColor: saveButtonColor },
            (!isFormComplete || hasErrors || disabled) && styles.disabledButton,
          ]}
          onPress={handleSave}
          disabled={!isFormComplete || hasErrors || disabled}
          activeOpacity={0.8}
        >
          <Text style={styles.saveButtonText}>{t.save}</Text>
        </TouchableOpacity>

        {/* Secondary Buttons */}
        <View
          style={[styles.secondaryButtons, isRTL && styles.secondaryButtonsRTL]}
        >
          {showClearButton && (
            <TouchableOpacity
              style={styles.clearButton}
              onPress={handleClear}
              disabled={disabled}
              activeOpacity={0.7}
            >
              <Text style={styles.clearButtonText}>{t.clear}</Text>
            </TouchableOpacity>
          )}

          {showCancelButton && onCancel && (
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onCancel}
              disabled={disabled}
              activeOpacity={0.7}
            >
              <Text style={styles.cancelButtonText}>{t.cancel}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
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
  fieldContainer: {
    marginBottom: 20,
  },
  labelContainer: {
    marginBottom: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textDark2,
    paddingHorizontal: 2,
  },
  labelError: {
    color: colors.error,
  },
  labelFocused: {
    color: colors.primary,
  },
  required: {
    color: colors.error,
    fontWeight: "bold",
  },
  inputContainer: {
    backgroundColor: colors.secondary,
    borderRadius: 12,
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 4,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  focusedContainer: {
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  multilineContainer: {
    minHeight: 120,
    paddingVertical: 12,
  },
  errorContainer: {
    backgroundColor: "#FFF5F5", // Light tint of error color
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: colors.textDark,
    paddingVertical: 12,
  },
  multilineInput: {
    minHeight: 96,
    paddingTop: 8,
  },
  helperContainer: {
    marginTop: 6,
    paddingHorizontal: 4,
  },
  characterCount: {
    fontSize: 12,
    color: colors.textLight,
    fontWeight: "500",
  },
  characterCountWarning: {
    color: colors.warning,
  },
  characterCountError: {
    color: colors.error,
  },
  errorText: {
    fontSize: 13,
    color: colors.error,
    fontWeight: "500",
  },
  buttonContainer: {
    paddingTop: 24,
    gap: 12,
  },
  buttonContainerRTL: {
    alignItems: "flex-end",
  },
  saveButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  disabledButton: {
    backgroundColor: colors.textLight,
    shadowOpacity: 0,
    elevation: 0,
  },
  saveButtonText: {
    color: colors.secondary,
    fontSize: 16,
    fontWeight: "600",
  },
  secondaryButtons: {
    flexDirection: "row",
    gap: 12,
    justifyContent: "center",
  },
  secondaryButtonsRTL: {
    flexDirection: "row-reverse",
  },
  clearButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    backgroundColor: "#FFF5F5", // Light tint
    borderWidth: 1,
    borderColor: colors.warning,
  },
  clearButtonText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: "500",
  },
  cancelButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    backgroundColor: colors.bgcolor,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cancelButtonText: {
    color: colors.textLight,
    fontSize: 14,
    fontWeight: "500",
  },
});

export default ProductForm;
