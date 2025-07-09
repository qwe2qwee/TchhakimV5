type Lang = "ar" | "en" | "fr";

// ترجمات نصية ثابتة (ليست دوال)
type StaticTranslation = Record<Lang, string>;

// ترجمات ديناميكية (دوال تقبل param اختياري)
type DynamicTranslation = Record<Lang, (param?: string | number) => string>;

// النوع النهائي (إما ثابت أو دالة)
type TranslationEntry = StaticTranslation | DynamicTranslation;

export const translationsSearch: Record<string, TranslationEntry> = {
  searchTitle: {
    ar: "البحث عن المنتجات",
    en: "Search Products",
    fr: "Rechercher des produits",
  },
  networkError: {
    ar: "خطاء في الاتصال بالشبكة",
    en: "Network error",
    fr: "Erreur de connexion",
  },
  filtersApplied: {
    ar: "تم تطبيق الفلاتر",
    en: "Filters applied",
    fr: "Filtres appliqués",
  },
  searchPlaceholder: {
    ar: "ابحث عن منتج...",
    en: "Search for a product...",
    fr: "Recherchez un produit...",
  },
  loadingMore: {
    ar: "جاري التحميل...",
    en: "Loading more...",
    fr: "Chargement en cours...",
  },
  scrollForMore: {
    ar: "اسحب للحصول على المزيد",
    en: "Scroll for more",
    fr: "Faites glisser pour obtenir plus",
  },
  suggestions: {
    ar: "اقتراحات",
    en: "Suggestions",
    fr: "Suggestions",
  },
  recentSearches: {
    ar: "بحث حديث",
    en: "Recent Searches",
    fr: "Recherches recentes",
  },
  searchButton: {
    ar: "بحث",
    en: "Search",
    fr: "Rechercher",
  },
  searching: {
    ar: "جاري البحث...",
    en: "Searching...",
    fr: "Recherche en cours...",
  },
  resultsFound: {
    ar: (param?: string | number) => `تم العثور على ${param ?? "0"} نتيجة`,
    en: (param?: string | number) => `${param ?? "0"} results found`,
    fr: (param?: string | number) => `${param ?? "0"} résultats trouvés`,
  },

  noResults: {
    ar: "لم يتم العثور على نتائج",
    en: "No results found",
    fr: "Aucun résultat trouvé",
  },
  typeMore: {
    ar: "اكتب ما لا يقل عن حرفين للبحث",
    en: "Type at least 2 characters to search",
    fr: "Tapez au moins 2 caractères pour rechercher",
  },
  // New translations for hardcoded strings
  discoverProducts: {
    ar: "اكتشف المنتجات التي تحتاجها",
    en: "Discover the products you need",
    fr: "Découvrez les produits dont vous avez besoin",
  },
  startSearch: {
    ar: "ابدأ البحث",
    en: "Start searching",
    fr: "Commencer la recherche",
  },
  tryDifferentWords: {
    ar: "جرب كلمات مختلفة أو تأكد من الإملاء",
    en: "Try different words or check spelling",
    fr: "Essayez des mots différents ou vérifiez l'orthographe",
  },

  searchTooShort: {
    ar: "الرجاء كتابة حرفين على الأقل",
    en: "Please type at least 2 characters",
    fr: "Veuillez taper au moins 2 caractères",
  },
  searchError: {
    ar: "حدث خطأ أثناء البحث",
    en: "An error occurred during the search",
    fr: "Une erreur s'est produite lors de la recherche",
  },
  searchFailed: {
    ar: "فشل في تنفيذ البحث. حاول مرة أخرى لاحقاً",
    en: "Search failed. Please try again later",
    fr: "La recherche a échoué. Veuillez réessayer plus tard",
  },
  searchTimeout: {
    ar: "انتهت مهلة البحث. تحقق من اتصالك وحاول مجددًا",
    en: "Search timed out. Check your connection and try again",
    fr: "Délai de recherche dépassé. Vérifiez votre connexion et réessayez",
  },
  retry: {
    ar: "إعادة المحاولة",
    en: "Retry",
    fr: "Réessayer",
  },
  error: {
    ar: "خطأ",
    en: "Error",
    fr: "Erreur",
  },
  maxResultsShown: {
    ar: (param?: string | number) =>
      `تم عرض أول ${param ?? "0"} فقط من النتائج`,
    en: (param?: string | number) =>
      `Showing only the first ${param ?? "0"} results`,
    fr: (param?: string | number) =>
      `Affichage des ${param ?? "0"} premiers résultats uniquement`,
  },

  typeMoreChars: {
    ar: "اكتب ما لا يقل عن حرفين للبحث",
    en: "Type at least 2 characters to search",
    fr: "Tapez au moins 2 caractères pour rechercher",
  },

  confirmDelete: {
    ar: "تأكيد الحذف",
    en: "Confirm Deletion",
    fr: "Confirmer la suppression",
  },
  confirmDeleteMessage: {
    ar: (param?: string | number) =>
      `هل تريد حذف "${param || "هذا العنصر"}" من عمليات البحث؟`,
    en: (param?: string | number) =>
      `Delete "${param || "this item"}" from recent searches?`,
    fr: (param?: string | number) =>
      `Supprimer "${param || "cet élément"}" des recherches récentes ?`,
  },

  cancel: {
    ar: "إلغاء",
    en: "Cancel",
    fr: "Annuler",
  },
  delete: {
    ar: "حذف",
    en: "Delete",
    fr: "Supprimer",
  },
  clearAllSearches: {
    ar: "مسح جميع عمليات البحث",
    en: "Clear All Searches",
    fr: "Effacer toutes les recherches",
  },
  clearAllSearchesMessage: {
    ar: "هل تريد مسح جميع عمليات البحث؟",
    en: "Clear all recent searches?",
    fr: "Effacer toutes les recherches récentes ?",
  },
  clearAll: {
    ar: "مسح الكل",
    en: "Clear All",
    fr: "Tout effacer",
  },
  startSearchh: {
    ar: "ابدأ البحث",
    en: "Start Searching",
    fr: "Commencez votre recherche",
  },
  typeMoree: {
    ar: "ابدأ بكتابة اسم المنتج أو الكلمة المفتاحية",
    en: "Start typing a product name or keyword",
    fr: "Commencez à taper un nom de produit ou un mot-clé",
  },
  startSearchA11y: {
    ar: "صورة بدء البحث",
    en: "Search start image",
    fr: "Image de début de recherche",
  },
};
