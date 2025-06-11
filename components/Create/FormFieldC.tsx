import React, { useState } from "react";
import { Animated, StyleSheet, Text, TextInput, View } from "react-native";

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

export default FormField;
