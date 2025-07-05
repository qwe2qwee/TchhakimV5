import { SignUpSchema } from "@/constants/Schemas";
import { z } from "zod";

export type LangType = "ar" | "en" | "fr";

// 7. إضافة نوع TypeScript للأخطاء
export interface OtpError {
  message: string;
  type:
    | "expired"
    | "invalid"
    | "rate_limit"
    | "network_error"
    | "validation_error"
    | "user_exists"
    | "unknown";
  originalError?: any;
}

// types/auth.ts
export interface AuthError {
  message: string;
  type:
    | "rate_limit"
    | "expired"
    | "invalid"
    | "network_error"
    | "validation_error"
    | "user_exists"
    | "user_not_exists"
    | "unknown";
  code?: string;
  originalError?: any;
}

export interface AuthResult<T> {
  success: boolean;
  data?: T;
  error?: AuthError;
}

export interface UserImageInfo {
  fullName: string;
  imageFilename: string;
  phone: string;
}

// types/auth.ts
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    type: string;
    originalError?: any;
  };
}

// signUp.ts

export type SignUpFormType = z.infer<typeof SignUpSchema>;

// 🏗️ Constants to avoid recreating
export const INITIAL_STATE: SignUpFormType = {
  name: "",
  email: "",
  password: "",
  phone: "",
};

export const FIELD_ORDER: (keyof SignUpFormType)[] = [
  "name",
  "email",
  "phone",
  "password",
];

export interface SignUpFormProps {
  onSubmit?: (data: SignUpFormType) => void;
}

export interface FontScalingConfig {
  shouldAdjustFontSize: boolean;
  minimumFontScale: number;
  allowFontScaling: boolean;
}

export interface ResponsiveDimensions {
  horizontalPadding: number;
  verticalPadding: number;
  iconContainerSize: number;
  iconSize: number;
  titleFontSize: number;
  titleLineHeight: number;
  subtitleFontSize: number;
  subtitleLineHeight: number;
  buttonHeight: number;
  buttonWidth: number;
  buttonFontSize: number;
  contentMaxWidth: number;
  sectionSpacing: number;
  titleSpacing: number;
  iconSpacing: number;
}

export interface ThemeColors {
  background: string;
  surface: string;
  primary: string;
  onPrimary: string;
  text: string;
  textSecondary: string;
}

// Theme configurations
const lightTheme: ThemeColors = {
  background: "#FFFFFF",
  surface: "#F7F7F7",
  primary: "#FF6E4E",
  onPrimary: "#FFFFFF",
  text: "#222222",
  textSecondary: "#717171",
};

export interface CustomOtpInputProps {
  numberOfInputs?: number;
  loading?: boolean;
  disabled?: boolean;
  secureTextEntry?: boolean;
  onChangeOtp: (otp: string) => void;
  onComplete?: (otp: string) => void;
  inputSize?: "small" | "medium" | "large";
  spacing?: number;
  autoFocus?: boolean;
  placeholder?: string;
  placeholderTextColor?: string;
  // Visual customization
  borderColor?: string;
  focusedBorderColor?: string;
  filledBorderColor?: string;
  errorBorderColor?: string;
  backgroundColor?: string;
  focusedBackgroundColor?: string;
  filledBackgroundColor?: string;
  textColor?: string;
  // Animation
  enableAnimation?: boolean;
  // Error state
  hasError?: boolean;
  // Custom styles
  containerStyle?: any;
  inputStyle?: any;
  // Accessibility
  accessibilityLabel?: string;
  // Validation
  allowedCharacters?: "numeric" | "alphabetic" | "alphanumeric";
  // Current code prop for controlled input
  code?: string;
}

export interface OtpInputRef {
  focus: () => void;
  clear: () => void;
  shake: () => void;
  getValue: () => string;
  setValue: (value: string) => void;
}
