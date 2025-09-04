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
  Dimensions,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  TextInput,
  View,
} from "react-native";

// المكونات
import { RecentSearches } from "@/components/Search/RecentSearches";
import { SearchInput } from "@/components/Search/SearchInput";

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

// الثوابت المحسنة للهواتف المحمولة
const MIN_SEARCH_LENGTH = 1; // تقليل الحد الأدنى لتحسين الاستجابة
const INITIAL_PAGE_SIZE = 8; // تحسين للشاشات الصغيرة
const LOAD_MORE_SIZE = 12; // تحميل تدريجي محسن
const SUGGESTIONS_DEBOUNCE_DELAY = 200; // استجابة أسرع
const TYPO_TOLERANCE_THRESHOLD = 0.8; // درجة التسامح مع الأخطاء
const MAX_SUGGESTIONS = 4; // عدد أقل للشاشات الصغيرة
const MAX_RECENT_SEARCHES = 3; // عدد أقل للتصميم النظيف

// الحصول على أبعاد الشاشة
const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

// دالة تحديد اللغة بناءً على الأحرف مع تحسينات
const detectLanguage = (text: string, defaultLang: string): string => {
  const arabicRegex = /[\u0600-\u06FF\u0750-\u077F]/;
  const englishRegex = /[a-zA-Z]/;
  const numberRegex = /[0-9]/;

  const arabicCount = (text.match(arabicRegex) || []).length;
  const englishCount = (text.match(englishRegex) || []).length;
  const numberCount = (text.match(numberRegex) || []).length;

  // إذا كان النص يحتوي على أرقام فقط، استخدم اللغة الافتراضية
  if (numberCount === text.length) return defaultLang;

  // إذا كان العربي أكثر من الإنجليزي
  if (arabicCount > englishCount) return "ar";
  if (englishCount > arabicCount) return "en";

  return defaultLang;
};

// دالة التسامح مع الأخطاء الإملائية
const calculateSimilarity = (str1: string, str2: string): number => {
  const longer = str1.length > str2.length ? str1 : str2;
  const shorter = str1.length > str2.length ? str2 : str1;

  if (longer.length === 0) return 1.0;

  const distance = levenshteinDistance(longer, shorter);
  return (longer.length - distance) / longer.length;
};

// دالة حساب المسافة بين النصوص (Levenshtein Distance)
const levenshteinDistance = (str1: string, str2: string): number => {
  const matrix = [];

  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  return matrix[str2.length][str1.length];
};

const Search = () => {
  // الحالات المحسنة
  const [searchState, setSearchState] =
    useState<SearchState>(initialSearchState);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [trendingSearches, setTrendingSearches] = useState<string[]>([]);
  const [showRecentSearches, setShowRecentSearches] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showTrending, setShowTrending] = useState(false);
  const [phone, setPhone] = useState("");
  const [isModalVisible, setModalVisible] = useState(false);
  const [networkConnectivity, setNetworkConnectivity] = useState<
    "good" | "poor" | "offline"
  >("good");

  const insets = useSafeAreaInsets();

  // المراجع
  const searchRequestIdRef = useRef<number>(0);
  const lastSearchRef = useRef<string>("");
  const searchInputRef = useRef<TextInput>(null);
  const suggestionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const searchStartTimeRef = useRef<number>(0);

  // الخطافات
  const { lang, user } = useAuth();
  const isGuest = !user || user.isGuest;
  const { theme } = useResponsiveTheme();
  const dynamicStyles = useMemo(() => getDynamicStyles(theme), [theme]);

  // الترجمة مع التحقق من الأمان
  const t = useCallback(
    (key: keyof typeof translationsSearch, param?: string | number): string => {
      const section = translationsSearch[key];
      if (!section) return key.toString();

      const validLangs = ["ar", "en", "fr"];
      const currentLang = validLangs.includes(lang) ? lang : "en";

      const value = section[currentLang] ?? section["en"] ?? key.toString();
      return typeof value === "function" ? value(param) : value;
    },
    [lang]
  );

  // جلب البحث الأخيرة المحسن
  const loadRecentSearches = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem("recent_searches");
      if (stored) {
        const parsed = JSON.parse(stored);
        setRecentSearches(
          Array.isArray(parsed) ? parsed.slice(0, MAX_RECENT_SEARCHES) : []
        );
      }
    } catch (error) {
      console.error("Failed to load recent searches:", error);
      setRecentSearches([]);
    }
  }, []);

  // جلب البحث الرائجة
  const loadTrendingSearches = useCallback(async () => {
    try {
      // محاكاة API للبحث الرائجة
      const mockTrending = ["آيفون 15", "سيارة مستعملة", "شقة للإيجار"];
      setTrendingSearches(mockTrending);
    } catch (error) {
      console.error("Failed to load trending searches:", error);
      setTrendingSearches([]);
    }
  }, []);

  // حفظ البحث الأخيرة مع تحسينات
  const saveRecentSearch = useCallback(
    async (term: string) => {
      if (!term.trim() || term.length < MIN_SEARCH_LENGTH) return;

      try {
        const updated = [
          term,
          ...recentSearches.filter(
            (t) => t.toLowerCase() !== term.toLowerCase()
          ),
        ].slice(0, MAX_RECENT_SEARCHES);

        setRecentSearches(updated);
        await AsyncStorage.setItem("recent_searches", JSON.stringify(updated));
      } catch (error) {
        console.error("Failed to save recent search:", error);
      }
    },
    [recentSearches]
  );

  // جلب الاقتراحات مع التسامح مع الأخطاء
  const fetchSuggestions = useCallback(async (term: string) => {
    if (term.length < MIN_SEARCH_LENGTH) {
      setSuggestions([]);
      return;
    }

    try {
      // محاكاة API للاقتراحات مع التسامح مع الأخطاء
      const baseSuggestions = [
        "آيفون للبيع",
        "آيفون جديد",
        "آيفون مستعمل",
        "آيباد",
        "أندرويد",
        "سامسونغ",
        "شاومي",
        "هواوي",
        "سيارة",
        "شقة",
        "فيلا",
        "محل",
        "مكتب",
      ];

      // فلترة بناءً على التشابه والتسامح مع الأخطاء
      const filteredSuggestions = baseSuggestions.filter((suggestion) => {
        const similarity = calculateSimilarity(
          term.toLowerCase(),
          suggestion.toLowerCase()
        );
        return (
          similarity >= TYPO_TOLERANCE_THRESHOLD ||
          suggestion.toLowerCase().includes(term.toLowerCase()) ||
          term.toLowerCase().includes(suggestion.toLowerCase())
        );
      });

      // إضافة اقتراحات ديناميكية
      const dynamicSuggestions = [
        `${term} للبيع`,
        `${term} جديد`,
        `${term} مستعمل`,
        `${term} رخيص`,
      ].filter((s) => !filteredSuggestions.includes(s));

      const allSuggestions = [
        ...filteredSuggestions,
        ...dynamicSuggestions,
      ].slice(0, MAX_SUGGESTIONS);

      setSuggestions(allSuggestions);
      setShowSuggestions(allSuggestions.length > 0);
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

  // البحث الرئيسي مع تحسينات الأداء
  const executeSearch = useCallback(
    async (term: string, isLoadMore = false) => {
      if (!term || term.length < MIN_SEARCH_LENGTH) return;

      const trimmedTerm = term.trim();

      // منع البحث المتكرر
      if (!isLoadMore && lastSearchRef.current === trimmedTerm) return;

      // تسجيل وقت بداية البحث لقياس الأداء
      if (!isLoadMore) {
        searchStartTimeRef.current = Date.now();
      }

      // إنشاء معرف فريد للطلب
      const currentRequestId = ++searchRequestIdRef.current;

      // إخفاء الاقتراحات
      setShowSuggestions(false);
      setShowRecentSearches(false);
      setShowTrending(false);

      try {
        // تحديث الحالة مع مؤشر التقدم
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
          return;
        }

        // حساب زمن البحث
        if (!isLoadMore) {
          const searchTime = Date.now() - searchStartTimeRef.current;
          console.log(`Search completed in ${searchTime}ms`);

          // تحديد جودة الاتصال بناءً على زمن البحث
          if (searchTime > 3000) {
            setNetworkConnectivity("poor");
          } else if (searchTime > 1000) {
            setNetworkConnectivity("good");
          }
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
        setNetworkConnectivity("poor");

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

  // معالجة تغيير النص مع تحسينات الاستجابة
  const handleTextChange = useCallback(
    (text: string) => {
      const trimmedText = text.trim();

      setSearchState((prev) => ({
        ...prev,
        searchTerm: text,
        error: null,
        ...(trimmedText.length === 0 && {
          results: [],
          hasSearched: false,
        }),
      }));

      // إدارة عرض الاقتراحات والبحثات السابقة
      if (trimmedText.length >= MIN_SEARCH_LENGTH) {
        debouncedSuggestions(trimmedText);
        setShowRecentSearches(false);
        setShowTrending(false);
      } else if (trimmedText.length === 0) {
        setShowSuggestions(false);
        setShowRecentSearches(recentSearches.length > 0);
        setShowTrending(
          trendingSearches.length > 0 && recentSearches.length === 0
        );
      } else {
        setShowSuggestions(false);
        setShowRecentSearches(false);
        setShowTrending(false);
      }
    },
    [debouncedSuggestions, recentSearches.length, trendingSearches.length]
  );

  // معالجة التركيز المحسنة
  const handleInputFocus = useCallback(() => {
    const trimmedTerm = searchState.searchTerm.trim();

    if (!trimmedTerm) {
      if (recentSearches.length > 0) {
        setShowRecentSearches(true);
        setShowTrending(false);
      } else if (trendingSearches.length > 0) {
        setShowTrending(true);
        setShowRecentSearches(false);
      }
    }
  }, [searchState.searchTerm, recentSearches.length, trendingSearches.length]);

  // معالجة فقدان التركيز
  const handleInputBlur = useCallback(() => {
    if (suggestionTimeoutRef.current) {
      clearTimeout(suggestionTimeoutRef.current);
      suggestionTimeoutRef.current = null;
    }

    suggestionTimeoutRef.current = setTimeout(() => {
      setShowSuggestions(false);
      setShowRecentSearches(false);
      setShowTrending(false);
      suggestionTimeoutRef.current = null;
    }, 150); // تقليل الزمن للاستجابة السريعة
  }, []);

  // اختيار اقتراح محسن
  const handleSuggestionSelect = useCallback(
    (suggestion: string) => {
      if (lastSearchRef.current === suggestion) return;

      setSearchState((prev) => ({ ...prev, searchTerm: suggestion }));
      setShowSuggestions(false);
      Keyboard.dismiss();

      setTimeout(() => executeSearch(suggestion), 50);
    },
    [executeSearch]
  );

  // اختيار بحث سابق محسن
  const handleRecentSearchSelect = useCallback(
    (term: string) => {
      setSearchState((prev) => ({ ...prev, searchTerm: term }));
      setShowRecentSearches(false);
      setShowTrending(false);
      Keyboard.dismiss();
      setTimeout(() => executeSearch(term), 50);
    },
    [executeSearch]
  );

  // اختيار بحث رائج
  const handleTrendingSearchSelect = useCallback(
    (term: string) => {
      setSearchState((prev) => ({ ...prev, searchTerm: term }));
      setShowTrending(false);
      setShowRecentSearches(false);
      Keyboard.dismiss();
      setTimeout(() => executeSearch(term), 50);
    },
    [executeSearch]
  );

  // مسح البحث محسن
  const clearSearch = useCallback(() => {
    searchRequestIdRef.current++;

    setSearchState(initialSearchState);
    setShowSuggestions(false);
    setShowTrending(trendingSearches.length > 0);
    setShowRecentSearches(recentSearches.length > 0);
    lastSearchRef.current = "";

    // التركيز على حقل البحث
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 100);
  }, [recentSearches.length, trendingSearches.length]);

  // تحميل المزيد محسن
  const handleLoadMore = useCallback(() => {
    if (
      !searchState.loadingMore &&
      searchState.hasMore &&
      searchState.searchTerm.trim() &&
      networkConnectivity !== "offline"
    ) {
      executeSearch(searchState.searchTerm.trim(), true);
    }
  }, [
    executeSearch,
    searchState.loadingMore,
    searchState.hasMore,
    searchState.searchTerm,
    networkConnectivity,
  ]);

  // حذف بحث سابق محسن
  const handleDeleteRecentSearch = useCallback(
    async (term: string) => {
      try {
        const updated = recentSearches.filter((t) => t !== term);
        setRecentSearches(updated);
        await AsyncStorage.setItem("recent_searches", JSON.stringify(updated));

        // إذا لم تعد هناك بحثات سابقة، أظهر الرائجة
        if (updated.length === 0 && trendingSearches.length > 0) {
          setShowRecentSearches(false);
          setShowTrending(true);
        }
      } catch (error) {
        console.error("Failed to delete recent search:", error);
      }
    },
    [recentSearches, trendingSearches.length]
  );

  // تحميل البيانات عند التحميل
  useEffect(() => {
    loadRecentSearches();
    loadTrendingSearches();

    return () => {
      searchRequestIdRef.current++;
      debouncedSuggestions.cancel();

      if (suggestionTimeoutRef.current) {
        clearTimeout(suggestionTimeoutRef.current);
        suggestionTimeoutRef.current = null;
      }
    };
  }, [loadRecentSearches, loadTrendingSearches, debouncedSuggestions]);

  // Modal handlers
  const openPhoneModal = useCallback(() => setModalVisible(true), []);
  const closePhoneModal = useCallback(() => setModalVisible(false), []);

  return (
    <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: "#fff" }}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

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

            {/* الاقتراحات مع النتائج الفورية */}
            {/* {showSuggestions && suggestions.length > 0 && (
              <SearchSuggestions
                suggestions={suggestions}
                onSelect={handleSuggestionSelect}
                searchTerm={searchState.searchTerm}
                instantResults={searchState.results.slice(0, 2)} // عرض نتائج فورية
                t={t}
              />
            )} */}

            {/* البحثات السابقة المحسنة */}
            {showRecentSearches && recentSearches.length > 0 && (
              <RecentSearches
                searches={recentSearches}
                onSelect={handleRecentSearchSelect}
                onDelete={handleDeleteRecentSearch}
                t={t}
              />
            )}

            {/* البحثات الرائجة */}
            {/* {showTrending && trendingSearches.length > 0 && (
              <TrendingSearches
                searches={trendingSearches}
                onSelect={handleTrendingSearchSelect}
                t={t}
              />
            )} */}
          </View>

          {/* النتائج مع التحميل الهيكلي */}
          {searchState.loading && searchState.results.length === 0 ? (
            <>
              <CardHomeSkeleton />
              <CardHomeSkeleton />
              <CardHomeSkeleton />
            </>
          ) : (
            searchState.results.map((item, index) => (
              <CardHome
                key={`${item.id}-${index}`}
                item={item}
                currentUserId={user?.id}
                isGuest={isGuest}
                setModalVisible={openPhoneModal}
                setPhone={setPhone}
                isOwnerProduct={item.owner.id === user?.id}
              />
            ))
          )}

          {/* رسالة فارغة محسنة */}
          {searchState.results.length === 0 &&
            searchState.hasSearched &&
            !searchState.loading && (
              <SearchEmpty
                searchTerm={searchState.searchTerm.trim()}
                error={searchState.error}
                onRetry={() => executeSearch(searchState.searchTerm.trim())}
                // onSuggestionSelect={handleSuggestionSelect}
                t={t}
              />
            )}

          {/* صفحة البداية */}
          {!searchState.searchTerm.trim() &&
            !searchState.hasSearched &&
            !searchState.loading && (
              <SearchPlaceholder
                recentSearches={recentSearches}
                trendingSearches={trendingSearches}
                onSearchSelect={handleRecentSearchSelect}
                t={t}
              />
            )}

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
