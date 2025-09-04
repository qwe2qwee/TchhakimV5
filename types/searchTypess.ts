export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  images: string[];
  category: string;
  location: string;
  owner: {
    id: string;
    name: string;
    avatar?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface SearchState {
  searchTerm: string;
  results: Product[];
  loading: boolean;
  loadingMore: boolean;
  hasSearched: boolean;
  hasMore: boolean;
  nextOffset: number | null;
  error: string | null;
}

export const initialSearchState: SearchState = {
  searchTerm: "",
  results: [],
  loading: false,
  loadingMore: false,
  hasSearched: false,
  hasMore: false,
  nextOffset: null,
  error: null,
};

// Enhanced search suggestion with instant results
export interface SearchSuggestionsProps {
  suggestions: string[];
  onSelect: (suggestion: string) => void;
  searchTerm?: string;
  instantResults?: Product[]; // للنتائج الفورية
  t: (key: string) => string;
}

export interface RecentSearchesProps {
  searches: string[];
  onSelect: (search: string) => void;
  onDelete: (search: string) => void;
  onClear?: () => void; // مسح كل البحثات السابقة
  t: (key: string) => string;
}

// New trending searches interface
export interface TrendingSearchesProps {
  searches: string[];
  onSelect: (search: string) => void;
  t: (key: string) => string;
}

export interface SearchEmptyProps {
  searchTerm: string;
  error: string | null;
  onRetry?: () => void;
  suggestions?: string[];
  onSuggestionSelect?: (suggestion: string) => void;
  t: (key: string, param?: any) => string;
}

// Enhanced search input with better UX
export interface SearchInputProps {
  searchTerm: string;
  loading: boolean;
  onTextChange: (text: string) => void;
  onSearch: () => void;
  onClear: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
  isSearchDisabled?: boolean;
  networkConnectivity?: "good" | "poor" | "offline";
  showVoiceSearch?: boolean;
  onVoiceSearch?: () => void;
  t: (key: string) => string;
}

// Search filter interface for advanced filtering
export interface SearchFiltersProps {
  filters: SearchFilters;
  onFiltersChange: (filters: SearchFilters) => void;
  onApply: () => void;
  onReset: () => void;
  isVisible: boolean;
  onClose: () => void;
  t: (key: string) => string;
}

export interface SearchFilters {
  category?: string;
  priceRange?: {
    min: number;
    max: number;
  };
  location?: string;
  condition?: "new" | "used" | "like_new";
  sortBy?: "newest" | "price_low" | "price_high" | "relevance";
  distance?: number; // في كم
}

// Search placeholder interface for initial state
export interface SearchPlaceholderProps {
  recentSearches: string[];
  trendingSearches: string[];
  onSearchSelect: (search: string) => void;
  t: (key: string) => string;
}

// Search progress indicator for poor connectivity
export interface SearchProgressIndicatorProps {
  t: (key: string) => string;
}

// Search result item highlighting
export interface SearchHighlightProps {
  text: string;
  searchTerm: string;
  style?: any;
}

// Voice search interface
export interface VoiceSearchProps {
  isListening: boolean;
  onStart: () => void;
  onStop: () => void;
  onResult: (text: string) => void;
  t: (key: string) => string;
}

// Search analytics for tracking
export interface SearchAnalytics {
  searchTerm: string;
  resultsCount: number;
  searchTime: number;
  selectedResult?: string;
  timestamp: number;
  language: string;
}

// Network connectivity types
export type NetworkConnectivity = "good" | "poor" | "offline";

// Search transition screen types
export type SearchTransitionType =
  | "recent"
  | "trending"
  | "categories"
  | "instant";

export interface SearchTransitionProps {
  type: SearchTransitionType;
  data: any[];
  onSelect: (item: any) => void;
  loading?: boolean;
  t: (key: string) => string;
}
