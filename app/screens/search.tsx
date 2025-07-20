import AsyncStorage from "@react-native-async-storage/async-storage";
import { debounce } from "lodash";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  View,
} from "react-native";

// المكونات
import { RecentSearches } from "@/components/Search/RecentSearches";
import { SearchInput } from "@/components/Search/SearchInput";
import { SearchSuggestions } from "@/components/Search/SearchSuggestions";

// الأدوات والخطافات
import CardHome from "@/components/Home/CardHome/CardHomeRoot";
import CardHomeSkeleton from "@/components/Home/CardHomeSkeleton";
import BackButton from "@/components/Home/Details/Backbottun";
import PhoneNumberModal from "@/components/Home/PhoneNumberModal";
import { SearchEmpty } from "@/components/Search/SearchEmpty";
import SearchPlaceholder from "@/components/Search/SearchPlaceholder";
import SearchScrollView from "@/components/Search/SearchScrollView";
import { THEME } from "@/constants";
import { translationsSearch } from "@/constants/langs/SearchLang";
import { getDynamicStyles } from "@/constants/styles/Search.styles";
import { useAuth } from "@/hooks/useAuth";
import { useResponsiveTheme } from "@/hooks/useResponsiveTheme";
import { searchProductsByTerm } from "@/lib/supabaseAPIS/Products";
import { initialSearchState, SearchState } from "@/types/search";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// الثوابت
const MIN_SEARCH_LENGTH = 2;
const INITIAL_PAGE_SIZE = 10;
const LOAD_MORE_SIZE = 20;
const SUGGESTIONS_DEBOUNCE_DELAY = 300;

// دالة تحديد اللغة بناءً على الأحرف
const detectLanguage = (text: string, defaultLang: string): string => {
  const arabicRegex = /[\u0600-\u06FF]/;
  const englishRegex = /[a-zA-Z]/;

  if (arabicRegex.test(text)) return "ar";
  if (englishRegex.test(text)) return "en";
  return defaultLang;
};

const Search = () => {
  // الحالات
  const [searchState, setSearchState] =
    useState<SearchState>(initialSearchState);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [showRecentSearches, setShowRecentSearches] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [phone, setPhone] = useState("");
  const [isModalVisible, setModalVisible] = useState(false);

  const insets = useSafeAreaInsets();

  // المراجع
  const searchRequestIdRef = useRef<number>(0); // بديل للـ AbortController
  const lastSearchRef = useRef<string>("");
  const searchInputRef = useRef<TextInput>(null);
  const suggestionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  // الخطافات
  const { lang, user } = useAuth();
  const isGuest = !user || user.isGuest;
  const { theme } = useResponsiveTheme();
  const dynamicStyles = useMemo(() => getDynamicStyles(theme), [theme]);

  // الترجمة مع التحقق من الأمان
  const t = useCallback(
    (key: keyof typeof translationsSearch, param?: string | number): string => {
      const section = translationsSearch[key];
      if (!section) return key.toString(); // إرجاع المفتاح إذا لم يوجد

      // التحقق من صحة اللغة
      const validLangs = ["ar", "en", "fr"];
      const currentLang = validLangs.includes(lang) ? lang : "en";

      const value = section[currentLang] ?? section["en"] ?? key.toString();

      // التحقق من نوع القيمة
      return typeof value === "function" ? value(param) : value;
    },
    [lang]
  );

  // جلب البحث الأخيرة
  const loadRecentSearches = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem("recent_searches");
      if (stored) {
        const parsed = JSON.parse(stored);
        setRecentSearches(Array.isArray(parsed) ? parsed.slice(0, 4) : []);
      }
    } catch (error) {
      console.error("Failed to load recent searches:", error);
      setRecentSearches([]);
    }
  }, []);

  // حفظ البحث الأخيرة
  const saveRecentSearch = useCallback(
    async (term: string) => {
      if (!term.trim()) return;

      try {
        const updated = [
          term,
          ...recentSearches.filter((t) => t !== term),
        ].slice(0, 4);
        setRecentSearches(updated);
        await AsyncStorage.setItem("recent_searches", JSON.stringify(updated));
      } catch (error) {
        console.error("Failed to save recent search:", error);
      }
    },
    [recentSearches]
  );

  // جلب الاقتراحات
  const fetchSuggestions = useCallback(async (term: string) => {
    if (term.length < MIN_SEARCH_LENGTH) {
      setSuggestions([]);
      return;
    }

    try {
      // محاكاة API للاقتراحات
      const mockSuggestions = [
        `${term} للبيع`,
        `${term} جديد`,
        `${term} مستعمل`,
      ].filter((s) => s.toLowerCase().includes(term.toLowerCase()));

      setSuggestions(mockSuggestions.slice(0, 5));
      setShowSuggestions(mockSuggestions.length > 0);
    } catch (error) {
      console.error("Failed to fetch suggestions:", error);
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, []);

  // البحث المؤجل للاقتراحات
  const debouncedSuggestions = useMemo(
    () => debounce(fetchSuggestions, SUGGESTIONS_DEBOUNCE_DELAY),
    [fetchSuggestions]
  );

  // البحث الرئيسي
  const executeSearch = useCallback(
    async (term: string, isLoadMore = false) => {
      if (!term || term.length < MIN_SEARCH_LENGTH) return;

      const trimmedTerm = term.trim();

      // منع البحث المتكرر
      if (!isLoadMore && lastSearchRef.current === trimmedTerm) return;

      // إنشاء معرف فريد للطلب
      const currentRequestId = ++searchRequestIdRef.current;

      // إخفاء الاقتراحات
      setShowSuggestions(false);
      setShowRecentSearches(false);

      try {
        // تحديث الحالة
        setSearchState((prev) => ({
          ...prev,
          loading: !isLoadMore,
          loadingMore: isLoadMore,
          hasSearched: true,
          error: null,
        }));

        // تحديد اللغة بناءً على المحتوى
        const detectedLang = detectLanguage(trimmedTerm, lang);

        // تنفيذ البحث
        const response = await searchProductsByTerm(
          trimmedTerm,
          detectedLang,
          isLoadMore ? LOAD_MORE_SIZE : INITIAL_PAGE_SIZE,
          isLoadMore ? searchState.nextOffset || 0 : 0
        );

        // التحقق من أن هذا هو آخر طلب
        if (currentRequestId !== searchRequestIdRef.current) {
          return; // تجاهل النتائج إذا كان هناك طلب أحدث
        }

        // تحديث النتائج
        setSearchState((prev) => ({
          ...prev,
          results: isLoadMore
            ? [...prev.results, ...response.products]
            : response.products,
          loading: false,
          loadingMore: false,
          hasMore: response.nextOffset !== null,
          nextOffset: response.nextOffset,
        }));

        // حفظ البحث الأخير
        if (!isLoadMore) {
          lastSearchRef.current = trimmedTerm;
          await saveRecentSearch(trimmedTerm);
        }
      } catch (error: any) {
        // التحقق من أن هذا هو آخر طلب
        if (currentRequestId !== searchRequestIdRef.current) {
          return;
        }

        console.error("Search error:", error);
        setSearchState((prev) => ({
          ...prev,
          loading: false,
          loadingMore: false,
          error: t("searchFailed"),
        }));
      }
    },
    [searchState.nextOffset, saveRecentSearch, t, lang]
  );

  // معالجة تغيير النص
  const handleTextChange = useCallback(
    (text: string) => {
      const trimmedText = text.trim();
      setSearchState((prev) => ({
        ...prev,
        searchTerm: text,
        error: null,
        ...(trimmedText.length === 0 && { results: [], hasSearched: false }),
      }));

      if (trimmedText.length >= MIN_SEARCH_LENGTH) {
        debouncedSuggestions(trimmedText);
        setShowRecentSearches(false);
      } else {
        setShowSuggestions(false);
        setShowRecentSearches(trimmedText.length === 0);
      }
    },
    [debouncedSuggestions]
  );

  // معالجة التركيز
  const handleInputFocus = useCallback(() => {
    if (!searchState.searchTerm.trim()) {
      setShowRecentSearches(true);
    }
  }, [searchState.searchTerm]);

  // معالجة فقدان التركيز
  const handleInputBlur = useCallback(() => {
    if (suggestionTimeoutRef.current) {
      clearTimeout(suggestionTimeoutRef.current);
      suggestionTimeoutRef.current = null;
    }

    suggestionTimeoutRef.current = setTimeout(() => {
      setShowSuggestions(false);
      setShowRecentSearches(false);
      suggestionTimeoutRef.current = null;
    }, 300);
  }, []);

  // اختيار اقتراح
  const handleSuggestionSelect = useCallback(
    (suggestion: string) => {
      // منع الاستدعاء المتكرر
      if (lastSearchRef.current === suggestion) return;

      setSearchState((prev) => ({ ...prev, searchTerm: suggestion }));
      setShowSuggestions(false);
      Keyboard.dismiss();

      // تأخير قصير للسماح بتحديث الواجهة
      setTimeout(() => executeSearch(suggestion), 100);
    },
    [executeSearch]
  );

  // اختيار بحث سابق
  const handleRecentSearchSelect = useCallback(
    (term: string) => {
      setSearchState((prev) => ({ ...prev, searchTerm: term }));
      setShowRecentSearches(false);
      Keyboard.dismiss();
      setTimeout(() => executeSearch(term), 100);
    },
    [executeSearch]
  );

  // مسح البحث
  const clearSearch = useCallback(() => {
    // إلغاء أي طلبات جارية
    searchRequestIdRef.current++;

    setSearchState(initialSearchState);
    setShowSuggestions(false);
    setShowRecentSearches(true);
    lastSearchRef.current = "";
  }, []);

  // تحميل المزيد
  const handleLoadMore = useCallback(() => {
    if (
      !searchState.loadingMore &&
      searchState.hasMore &&
      searchState.searchTerm.trim()
    ) {
      executeSearch(searchState.searchTerm.trim(), true);
    }
  }, [
    executeSearch,
    searchState.loadingMore,
    searchState.hasMore,
    searchState.searchTerm,
  ]);

  // حذف بحث سابق
  const handleDeleteRecentSearch = useCallback(
    async (term: string) => {
      try {
        const updated = recentSearches.filter((t) => t !== term);
        setRecentSearches(updated);
        await AsyncStorage.setItem("recent_searches", JSON.stringify(updated));
      } catch (error) {
        console.error("Failed to delete recent search:", error);
      }
    },
    [recentSearches]
  );

  // تحميل البحث الأخيرة عند التحميل
  useEffect(() => {
    loadRecentSearches();

    return () => {
      // تنظيف الموارد
      searchRequestIdRef.current++;
      debouncedSuggestions.cancel();

      if (suggestionTimeoutRef.current) {
        clearTimeout(suggestionTimeoutRef.current);
        suggestionTimeoutRef.current = null;
      }
    };
  }, [loadRecentSearches, debouncedSuggestions]);

  // Modal handlers
  const openPhoneModal = useCallback(() => setModalVisible(true), []);
  const closePhoneModal = useCallback(() => setModalVisible(false), []);

  return (
    <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: "#fff" }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <SearchScrollView
          onEndReached={handleLoadMore}
          loadingMore={searchState.loadingMore}
        >
          <BackButton
            variant="ghost"
            size="medium"
            go="r"
            justB
            tintColor={THEME.COLORS.textDark}
            containerStyle={{
              margin: 0,
              padding: 0,
              justifyContent: "flex-start",
            }}
          />

          <View style={[dynamicStyles.searchSection]}>
            <SearchInput
              ref={searchInputRef}
              searchTerm={searchState.searchTerm}
              loading={searchState.loading}
              onTextChange={handleTextChange}
              onSearch={() => executeSearch(searchState.searchTerm.trim())}
              onClear={clearSearch}
              isSearchDisabled={searchState.loading}
              onFocus={handleInputFocus}
              onBlur={handleInputBlur}
              t={t}
            />

            {showSuggestions && suggestions.length > 0 && (
              <SearchSuggestions
                suggestions={suggestions}
                onSelect={handleSuggestionSelect}
                t={t}
              />
            )}

            {showRecentSearches && recentSearches.length > 0 && (
              <RecentSearches
                searches={recentSearches}
                onSelect={handleRecentSearchSelect}
                onDelete={handleDeleteRecentSearch}
                t={t}
              />
            )}
          </View>

          {searchState.loading && searchState.results.length === 0 ? (
            <>
              <CardHomeSkeleton />
              <CardHomeSkeleton />
              <CardHomeSkeleton />
            </>
          ) : (
            searchState.results.map((item) => (
              <CardHome
                key={item.id}
                item={item}
                currentUserId={user?.id}
                isGuest={isGuest}
                setModalVisible={openPhoneModal}
                setPhone={setPhone}
                isOwnerProduct={item.owner.id === user?.id}
              />
            ))
          )}
          {searchState.results.length === 0 &&
            searchState.hasSearched &&
            !searchState.loading && (
              <SearchEmpty
                searchTerm={searchState.searchTerm.trim()}
                error={searchState.error}
                onRetry={() => executeSearch(searchState.searchTerm.trim())}
                t={t}
              />
            )}

          {!searchState.searchTerm.trim() &&
            !searchState.hasSearched &&
            !searchState.loading && <SearchPlaceholder t={t} />}

          <PhoneNumberModal
            phoneNumber={phone}
            isVisible={isModalVisible}
            onClose={closePhoneModal}
            lang={lang}
          />
        </SearchScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default Search;
