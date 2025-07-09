// Translations for Arabic, English, and French
export const translationPorducts = {
  en: {
    headerTitle: "My Products",
    loading: "Loading...",
    noProducts: "You have no products.",
    errorDeleting: "Failed to delete product. Please try again.",
    confirmDelete: "Confirm Delete",
    confirmDeleteMessage: "Are you sure you want to delete this product?",
    cancel: "Cancel",
    delete: "Delete",
    error: "Error",
    errorFetchingUser: "Error fetching user.",
    errorFetchingProducts: "Error fetching products.",
    errorNetwork: "Network error. Please check your connection.",
    success: "Success",
    productDeleted: "Product deleted successfully.",
    unknownCity: "Unknown City",
    retrying: "Retrying...", // ✅ تمت الإضافة
  },
  ar: {
    headerTitle: "منتجاتي",
    loading: "جاري التحميل...",
    noProducts: "ليس لديك منتجات.",
    errorDeleting: "فشل في حذف المنتج. يرجى المحاولة مرة أخرى.",
    confirmDelete: "تأكيد الحذف",
    confirmDeleteMessage: "هل أنت متأكد من حذف هذا المنتج؟",
    cancel: "إلغاء",
    delete: "حذف",
    errorFetchingUser: "خطاء في جلب المستخدم.",
    error: "خطأ",
    errorFetchingProducts: "حدث خطأ أثناء جلب المنتجات.",
    errorNetwork: "تحقق من الاتصال بالإنترنت.",
    success: "تم بنجاح",
    productDeleted: "تم حذف المنتج بنجاح.",
    unknownCity: "مدينة غير معروفة",
    retrying: "جاري إعادة المحاولة...", // ✅ تمت الإضافة
  },
  fr: {
    headerTitle: "Mes Produits",
    loading: "Chargement...",
    noProducts: "Vous n'avez aucun produit.",
    errorDeleting: "Échec de la suppression du produit. Veuillez réessayer.",
    confirmDelete: "Confirmer la suppression",
    confirmDeleteMessage: "Êtes-vous sûr de vouloir supprimer ce produit ?",
    cancel: "Annuler",
    delete: "Supprimer",
    error: "Erreur",
    errorFetchingUser: "Erreur lors de la récupération de l'utilisateur.",
    errorFetchingProducts: "Erreur lors de la récupération des produits.",
    errorNetwork: "Erreur réseau. Veuillez vérifier votre connexion.",
    success: "Succès",
    productDeleted: "Produit supprimé avec succès.",
    unknownCity: "Ville inconnue",
    retrying: "Nouvelle tentative en cours...", // ✅ تمت الإضافة
  },
};

export const translationDelModal = {
  en: {
    title: "Are you sure?",
    subtitle:
      "This action cannot be undone. Do you want to delete this product?",
    confirm: "Delete",
    cancel: "Cancel",
    loading: "Deleting...",
  },
  ar: {
    title: "هل أنت متأكد؟",
    subtitle: "لا يمكن التراجع عن هذا الإجراء. هل تريد حذف هذا المنتج؟",
    confirm: "حذف",
    cancel: "إلغاء",
    loading: "جار الحذف...",
  },
  fr: {
    title: "Êtes-vous sûr ?",
    subtitle:
      "Cette action ne peut pas être annulée. Voulez-vous supprimer ce produit ?",
    confirm: "Supprimer",
    cancel: "Annuler",
    loading: "Suppression...",
  },
};

// constants/langs/ProductLang.ts
export const translationProductMessaging = {
  title: {
    ar: "محادثة حول المنتج",
    en: "Product Conversation",
    fr: "Conversation sur le produit",
  },
  loading: {
    ar: "جارٍ التحميل...",
    en: "Loading...",
    fr: "Chargement...",
  },
  guestMessage: {
    ar: "قم بتسجيل الدخول للمشاركة في المحادثة حول هذا المنتج",
    en: "Log in to participate in the conversation about this product",
    fr: "Connectez-vous pour participer à la conversation sur ce produit",
  },
  emptyMessages: {
    ar: "لا توجد رسائل بعد. ابدأ المحادثة!",
    en: "No messages yet. Start the conversation!",
    fr: "Aucun message pour le moment. Commencez la conversation !",
  },
};
