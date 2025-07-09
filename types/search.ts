import { translationsSearch } from "@/constants/langs/SearchLang";
import { ProductDisplay } from "@/types/product";

export const DEVICE_SIZES = {
  SMALL: "small",
  MEDIUM: "medium",
  LARGE: "large",
  XLARGE: "xlarge",
} as const;

export type DeviceSize = (typeof DEVICE_SIZES)[keyof typeof DEVICE_SIZES];

export interface SearchState {
  searchTerm: string;
  results: ProductDisplay[];
  loading: boolean;
  hasSearched: boolean;
  error: string | null;
  lastSearchTerm: string;
  hasMore: boolean;
  loadingMore: boolean;
  nextOffset: number | null;
}

export const initialSearchState: SearchState = {
  searchTerm: "",
  results: [],
  loading: false,
  hasSearched: false,
  error: null,
  lastSearchTerm: "",
  hasMore: false,
  loadingMore: false,
  nextOffset: null,
};

export type ThemeColors = {
  primary: string;
  secondary: string;
  textLight: string;
  textDark: string;
  textDark2: string;
  bgcolor: string;
  error: string;
  success: string;
  warning: string;
  border: string;
  shadow: string;
};

export type ThemeSpacing = {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  xxl: number;
};

export type ThemeFontSize = {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  xxl: number;
  title: number;
};

export type ThemeBorderRadius = {
  sm: number;
  md: number;
  lg: number;
};

export type ThemeLayout = {
  deviceSize: DeviceSize;
  isTablet: boolean;
  isLandscape: boolean;
  isSmallScreen: boolean;
  isLargeScreen: boolean;
  hasNotch: boolean;
  headerHeight: number;
  inputHeight: number;
  buttonMinWidth: number;
  containerPadding: number;
  cardSpacing: number;
  safeAreaTop: number;
  safeAreaBottom: number;
};

export type ThemeType = {
  colors: ThemeColors;
  spacing: ThemeSpacing;
  fontSize: ThemeFontSize;
  borderRadius: ThemeBorderRadius;
  layout: ThemeLayout;
  deviceInfo: {
    width: number;
    height: number;
    deviceSize: DeviceSize;
    pixelRatio: number;
    isTablet: boolean;
    isLandscape: boolean;
    isSmallScreen: boolean;
    isLargeScreen: boolean;
    hasNotch: boolean;
    aspectRatio: number;
  };
};

interface PriceRange {
  min: string; // لأنك تستخدم TextInput مع قيم نصية
  max: string;
}

export interface SearchFiltersType {
  category: string;
  priceRange: PriceRange;
  brand: string;
  rating: string;
}

export interface SearchFiltersProps {
  filters: SearchFiltersType;
  onApply: (filters: SearchFiltersType) => void;
  onClear: () => void;
  activeCount: number;
  t: (key: keyof typeof translationsSearch, param?: any) => string;
}

export interface SearchSuggestionsProps {
  suggestions: string[];
  onSelect: (suggestion: string) => void;
  t: (key: keyof typeof translationsSearch, param?: any) => string;
}

export interface RecentSearchesProps {
  searches: string[];
  onSelect: (searchTerm: string) => void;
  onDelete: (item: string) => void;
  t: (key: keyof typeof translationsSearch, param?: any) => string;
}

export interface SearchPlaceholderProps {
  t: (key: keyof typeof translationsSearch, param?: any) => string;
}

export interface SearchInputProps {
  searchTerm: string;
  loading: boolean;
  isSearchDisabled: boolean;
  onTextChange: (text: string) => void;
  onSearch: () => void;
  onClear: () => void;
  onFocus?: () => void;
  onBlur?: () => void;

  t: (key: keyof typeof translationsSearch, param?: any) => string;
}

export interface SearchEmptyProps {
  error: string | null;
  searchTerm: string;
  onRetry: () => void;
  t: (key: keyof typeof translationsSearch, param?: any) => string;
}
