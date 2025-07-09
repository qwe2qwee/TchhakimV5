export const translationBuyModal = {
  ar: {
    title: "من عملية البيع",
    subtitle:
      "الرسوم أمانة في ذمة المعلن سواء تمت المبايعة\nعن طريق تشكم أو بسببه",
    buttonTitle: "موافق",
  },
  en: {
    title: "Sale Process",
    subtitle:
      "The fees are the advertiser's responsibility whether the sale\nwas made through Checkm or because of it.",
    buttonTitle: "Agree",
  },
  fr: {
    title: "Processus de vente",
    subtitle:
      "Les frais sont à la charge de l'annonceur, que la vente\nait été réalisée via Checkm ou grâce à celui-ci.",
    buttonTitle: "D'accord",
  },
};

export const translationsProdut = {
  // Arabic translations
  ar: {
    // Basic actions
    save: "حفظ المنتج",
    cancel: "إلغاء",
    edit: "تعديل",
    delete: "حذف",
    saving: "جاري الحفظ...",
    loading: "جاري التحميل...",
    goBack: "الرجوع",
    productLimitExceeded:
      "لقد تجاوزت الحد الأقصى للمنتجات المسموح به. يرجى ترقية اشتراكك.",

    // Status messages
    success: "نجح",
    error: "خطأ",
    warning: "تحذير",
    info: "معلومات",
    ok: "موافق",
    yes: "نعم",
    no: "لا",
    mainPhotoUploaded: "تم رفع الصورة الرئيسية",
    additionalPhotosCount: (count: number) => `${count} صور إضافية`,
    deletingImages: "جاري حذف الصور...",
    cleaningUp: "جاري التنظيف...",
    changesDiscarded: "تم تجاهل جميع التغييرات.",
    noChangesMade: "لم يتم إجراء أي تغييرات.",
    cancelled: "تم الإلغاء",
    confirmClear: "مسح جميع الصور",
    confirmClearMessage: "هل أنت متأكد أنك تريد إزالة جميع الصور الإضافية؟",
    clear: "مسح",
    guestPrompt: {
      createProduct: "يرجى تسجيل الدخول لإنشاء منتج جديد.",
    },
    viewProduct: "عرض المنتج",

    // Form actions
    productSavedSuccessfully: "تم حفظ المنتج بنجاح!",
    failedToSaveProduct: "فشل في حفظ المنتج. يرجى المحاولة مرة أخرى.",
    cancelConfirmation:
      "هل أنت متأكد من أنك تريد الإلغاء؟ ستفقد جميع التغييرات.",
    continueEditing: "متابعة التحرير",
    discardChanges: "تجاهل التغييرات",
    unsavedChanges: "لديك تغييرات غير محفوظة",

    // Form labels and placeholders
    productName: "اسم المنتج",
    productDescription: "وصف المنتج",
    productPrice: "سعر المنتج",
    mainPhoto: "الصورة الرئيسية",
    additionalPhotos: "صور إضافية",
    city: "المدينة",
    category: "الفئة",
    mainCategory: "الفئة الرئيسية",
    subCategory: "الفئة الفرعية",
    specificCategory: "الفئة المحددة",

    // Placeholders
    enterProductName: "أدخل اسم المنتج",
    enterProductDescription: "أدخل وصف المنتج",
    enterProductPrice: "أدخل سعر المنتج",
    selectCity: "اختر المدينة",
    selectCategory: "اختر الفئة",
    selectMainCategory: "اختر الفئة الرئيسية",
    selectSubCategory: "اختر الفئة الفرعية",

    // Validation errors
    errors: {
      // Name validation
      nameRequired: "اسم المنتج مطلوب",
      nameMinLength: "يجب أن يكون اسم المنتج 3 أحرف على الأقل",
      nameMaxLength: "يجب أن يكون اسم المنتج أقل من 100 حرف",

      // Description validation
      descriptionRequired: "وصف المنتج مطلوب",
      descriptionMinLength: "يجب أن يكون الوصف 10 أحرف على الأقل",
      descriptionMaxLength: "يجب أن يكون الوصف أقل من 1000 حرف",

      // Price validation
      priceRequired: "سعر المنتج مطلوب",
      priceInvalid: "يجب أن يكون السعر رقماً موجباً صحيحاً",
      priceMinValue: "يجب أن يكون السعر أكبر من صفر",
      priceMaxValue: "لا يمكن أن يتجاوز السعر 1,000,000",

      // Photo validation
      photoRequired: "الصورة الرئيسية مطلوبة",
      photoUploadFailed: "فشل في رفع الصورة",
      photoSizeLimit: "حجم الصورة كبير جداً (الحد الأقصى 5 ميجابايت)",
      photoFormatInvalid: "تنسيق الصورة غير صحيح (يُسمح بـ JPG, PNG, WEBP)",

      // Location validation
      cityRequired: "المدينة مطلوبة",

      // Category validation
      categoryRequired: "الفئة الرئيسية مطلوبة",

      // General validation
      fieldRequired: "هذا الحقل مطلوب",
      invalidInput: "المدخل غير صحيح",
      networkError: "خطأ في الشبكة. تحقق من اتصال الإنترنت",
      serverError: "خطأ في الخادم. يرجى المحاولة لاحقاً",
    },

    pleaseLoginFirst: "يرجى تسجيل الدخول أولاً لإنشاء منتج",
    validationError: "خطأ في التحقق",
    pleaseSelectCategory: "يرجى اختيار فئة رئيسية",
    invalidCategorySelected: "فئة غير صالحة مختارة. يرجى اختيار فئة صالحة.",
    invalidProductData: "بيانات المنتج غير صالحة. يرجى التحقق من المدخلات.",
    productCreatedWithId: "تم إنشاء المنتج بالرقم التعريفي:",
    networkError: "خطأ في الشبكة. يرجى التحقق من الاتصال والمحاولة مرة أخرى.",

    // Help texts
    help: {
      productName: "اختر اسماً وصفياً وواضحاً لمنتجك",
      productDescription: "صف منتجك بالتفصيل لجذب المشترين",
      productPrice: "حدد سعراً عادلاً ومنافساً",
      mainPhoto: "أضف صورة رئيسية واضحة وجذابة",
      additionalPhotos: "أضف المزيد من الصور لإظهار تفاصيل المنتج",
      categories: "اختر الفئات المناسبة لسهولة العثور على منتجك",
    },

    // Photo picker
    addMainPhoto: "إضافة صورة رئيسية",
    addMorePhotos: "إضافة المزيد من الصور",
    changePhoto: "تغيير الصورة",
    removePhoto: "إزالة الصورة",
    photoGallery: "معرض الصور",
    camera: "الكاميرا",

    // Requirements
    required: "مطلوب",
    optional: "اختياري",
    characters: "حرف",
    charactersLeft: "حرف متبقي",
    maxPhotos: "الحد الأقصى للصور",
    noProductData: "بيانات المنتج غير صالحة",

    // Units
    currency: "ريال",
    currencySymbol: "ر.س",
  },

  // English translations
  en: {
    // Basic actions
    save: "Save Product",
    cancel: "Cancel",
    edit: "Edit",
    delete: "Delete",
    saving: "Saving...",
    loading: "Loading...",
    goBack: "Go Back",
    // Status messages
    success: "Success",
    error: "Error",
    warning: "Warning",
    info: "Information",
    ok: "OK",
    yes: "Yes",
    no: "No",
    productLimitExceeded:
      "You have exceeded the product limit. Please upgrade your subscription.",

    mainPhotoUploaded: "Main photo uploaded",
    additionalPhotosCount: (count: number) => `${count} additional photos`,
    deletingImages: "Deleting uploaded images...",
    cleaningUp: "Cleaning up...",
    changesDiscarded: "All changes have been discarded.",
    noChangesMade: "No changes were made.",
    cancelled: "Cancelled",
    confirmClear: "Clear All Photos",
    confirmClearMessage:
      "Are you sure you want to remove all additional photos?",
    clear: "Clear",
    guestPrompt: {
      createProduct: "Please login to create a new product.",
    },
    viewProduct: "View Product",

    // Form actions
    productSavedSuccessfully: "Product saved successfully!",
    failedToSaveProduct: "Failed to save product. Please try again.",
    cancelConfirmation:
      "Are you sure you want to cancel? All changes will be lost.",
    continueEditing: "Continue Editing",
    discardChanges: "Discard Changes",
    unsavedChanges: "You have unsaved changes",

    // Form labels and placeholders
    productName: "Product Name",
    productDescription: "Product Description",
    productPrice: "Product Price",
    mainPhoto: "Main Photo",
    additionalPhotos: "Additional Photos",
    city: "City",
    category: "Category",
    mainCategory: "Main Category",
    subCategory: "Sub Category",
    specificCategory: "Specific Category",

    // Placeholders
    enterProductName: "Enter product name",
    enterProductDescription: "Enter product description",
    enterProductPrice: "Enter product price",
    selectCity: "Select city",
    selectCategory: "Select category",
    selectMainCategory: "Select main category",
    selectSubCategory: "Select sub category",

    pleaseLoginFirst: "Please login first to create a product",
    validationError: "Validation Error",
    pleaseSelectCategory: "Please select a main category",
    invalidCategorySelected:
      "Invalid category selected. Please choose a valid category.",
    invalidProductData: "Invalid product data. Please check your inputs.",
    productCreatedWithId: "Product created with ID:",
    networkError: "Network error. Please check your connection and try again.",

    // Validation errors
    errors: {
      // Name validation
      nameRequired: "Product name is required",
      nameMinLength: "Product name must be at least 3 characters",
      nameMaxLength: "Product name must be less than 100 characters",

      // Description validation
      descriptionRequired: "Product description is required",
      descriptionMinLength: "Description must be at least 10 characters",
      descriptionMaxLength: "Description must be less than 1000 characters",

      // Price validation
      priceRequired: "Product price is required",
      priceInvalid: "Price must be a valid positive number",
      priceMinValue: "Price must be greater than zero",
      priceMaxValue: "Price cannot exceed 1,000,000",

      // Photo validation
      photoRequired: "Main photo is required",
      photoUploadFailed: "Failed to upload photo",
      photoSizeLimit: "Photo size is too large (max 5MB)",
      photoFormatInvalid: "Invalid photo format (JPG, PNG, WEBP allowed)",

      // Location validation
      cityRequired: "City is required",

      // Category validation
      categoryRequired: "Main category is required",

      // General validation
      fieldRequired: "This field is required",
      invalidInput: "Invalid input",
      networkError: "Network error. Check your internet connection",
      serverError: "Server error. Please try again later",
    },

    // Help texts
    help: {
      productName: "Choose a descriptive and clear name for your product",
      productDescription: "Describe your product in detail to attract buyers",
      productPrice: "Set a fair and competitive price",
      mainPhoto: "Add a clear and attractive main photo",
      additionalPhotos: "Add more photos to show product details",
      categories: "Choose appropriate categories for easy product discovery",
    },

    // Photo picker
    addMainPhoto: "Add Main Photo",
    addMorePhotos: "Add More Photos",
    changePhoto: "Change Photo",
    removePhoto: "Remove Photo",
    photoGallery: "Photo Gallery",
    camera: "Camera",

    // Requirements
    required: "Required",
    optional: "Optional",
    characters: "characters",
    charactersLeft: "characters left",
    maxPhotos: "Max photos",
    noProductData: "No product data",

    // Units
    currency: "SAR",
    currencySymbol: "SAR",
  },

  // French translations
  fr: {
    // Basic actions
    save: "Enregistrer le Produit",
    cancel: "Annuler",
    edit: "Modifier",
    delete: "Supprimer",
    saving: "Enregistrement...",
    loading: "Chargement...",
    productLimitExceeded:
      "Vous avez dépassé la limite de produits autorisés. Veuillez améliorer votre abonnement.",

    // Status messages
    success: "Succès",
    error: "Erreur",
    warning: "Avertissement",
    info: "Information",
    ok: "OK",
    yes: "Oui",
    goBack: "Retour",
    no: "Non",
    noProductData: "Aucune données de produit",

    mainPhotoUploaded: "Photo principale téléchargée",
    additionalPhotosCount: (count: number) => `${count} photos supplémentaires`,
    deletingImages: "Suppression des images...",
    cleaningUp: "Nettoyage...",
    changesDiscarded: "Toutes les modifications ont été ignorées.",
    noChangesMade: "Aucune modification n'a été apportée.",
    cancelled: "Annulé",
    confirmClear: "Supprimer toutes les photos",
    confirmClearMessage:
      "Voulez-vous vraiment supprimer toutes les photos supplémentaires ?",
    clear: "Supprimer",
    guestPrompt: {
      createProduct: "Veuillez vous connecter pour créer un nouveau produit.",
    },
    viewProduct: "Voir le produit",

    // Form actions
    productSavedSuccessfully: "Produit enregistré avec succès!",
    failedToSaveProduct:
      "Échec de l'enregistrement du produit. Veuillez réessayer.",
    cancelConfirmation:
      "Êtes-vous sûr de vouloir annuler? Toutes les modifications seront perdues.",
    continueEditing: "Continuer l'Édition",
    discardChanges: "Ignorer les Modifications",
    unsavedChanges: "Vous avez des modifications non enregistrées",

    // Form labels and placeholders
    productName: "Nom du Produit",
    productDescription: "Description du Produit",
    productPrice: "Prix du Produit",
    mainPhoto: "Photo Principale",
    additionalPhotos: "Photos Supplémentaires",
    city: "Ville",
    category: "Catégorie",
    mainCategory: "Catégorie Principale",
    subCategory: "Sous-Catégorie",
    specificCategory: "Catégorie Spécifique",

    // Placeholders
    enterProductName: "Entrez le nom du produit",
    enterProductDescription: "Entrez la description du produit",
    enterProductPrice: "Entrez le prix du produit",
    selectCity: "Sélectionnez la ville",
    selectCategory: "Sélectionnez la catégorie",
    selectMainCategory: "Sélectionnez la catégorie principale",
    selectSubCategory: "Sélectionnez la sous-catégorie",

    pleaseLoginFirst: "Veuillez d'abord vous connecter pour créer un produit",
    validationError: "Erreur de validation",
    pleaseSelectCategory: "Veuillez sélectionner une catégorie principale",
    invalidCategorySelected:
      "Catégorie invalide sélectionnée. Veuillez choisir une catégorie valide.",
    invalidProductData:
      "Données du produit invalides. Veuillez vérifier vos saisies.",
    productCreatedWithId: "Produit créé avec l'ID :",
    networkError:
      "Erreur réseau. Veuillez vérifier votre connexion et réessayer.",

    // Validation errors
    errors: {
      // Name validation
      nameRequired: "Le nom du produit est requis",
      nameMinLength: "Le nom du produit doit contenir au moins 3 caractères",
      nameMaxLength: "Le nom du produit doit contenir moins de 100 caractères",

      // Description validation
      descriptionRequired: "La description du produit est requise",
      descriptionMinLength:
        "La description doit contenir au moins 10 caractères",
      descriptionMaxLength:
        "La description doit contenir moins de 1000 caractères",

      // Price validation
      priceRequired: "Le prix du produit est requis",
      priceInvalid: "Le prix doit être un nombre positif valide",
      priceMinValue: "Le prix doit être supérieur à zéro",
      priceMaxValue: "Le prix ne peut pas dépasser 1,000,000",

      // Photo validation
      photoRequired: "La photo principale est requise",
      photoUploadFailed: "Échec du téléchargement de la photo",
      photoSizeLimit: "La taille de la photo est trop importante (max 5MB)",
      photoFormatInvalid: "Format de photo invalide (JPG, PNG, WEBP autorisés)",

      // Location validation
      cityRequired: "La ville est requise",

      // Category validation
      categoryRequired: "La catégorie principale est requise",

      // General validation
      fieldRequired: "Ce champ est requis",
      invalidInput: "Entrée invalide",
      networkError: "Erreur réseau. Vérifiez votre connexion internet",
      serverError: "Erreur serveur. Veuillez réessayer plus tard",
    },

    // Help texts
    help: {
      productName: "Choisissez un nom descriptif et clair pour votre produit",
      productDescription:
        "Décrivez votre produit en détail pour attirer les acheteurs",
      productPrice: "Fixez un prix équitable et compétitif",
      mainPhoto: "Ajoutez une photo principale claire et attrayante",
      additionalPhotos:
        "Ajoutez plus de photos pour montrer les détails du produit",
      categories:
        "Choisissez les catégories appropriées pour faciliter la découverte du produit",
    },

    // Photo picker
    addMainPhoto: "Ajouter Photo Principale",
    addMorePhotos: "Ajouter Plus de Photos",
    changePhoto: "Changer la Photo",
    removePhoto: "Supprimer la Photo",
    photoGallery: "Galerie Photos",
    camera: "Caméra",

    // Requirements
    required: "Requis",
    optional: "Optionnel",
    characters: "caractères",
    charactersLeft: "caractères restants",
    maxPhotos: "Photos max",

    // Units
    currency: "SAR",
    currencySymbol: "SAR",
  },
};

export const photoPickerTranslations = {
  en: {
    addPhoto: "Add Photo",
    addMainPhoto: "Add Main Photo",
    addDescriptionPhoto: "Add Photo",
    changePhoto: "Change Photo",
    deletePhoto: "Delete Photo",
    confirmDelete: "Are you sure you want to delete this photo?",
    cancel: "Cancel",
    delete: "Delete",
    uploadingImage: "Uploading image...",
    deletingImage: "Deleting image...",
    additionalPhotos: "Additional Photos",
    tapForOptions: "Tap for options",
    options: "Options",
    photoOptions: "Photo Options",
    chooseAction: "Choose an action",
    uploadFailed: "Upload Failed",
    failedToUploadImage: "Failed to upload image. Please try again.",
    error: "Error",
    failedToPickImage: "Failed to pick image",
    permissionRequired: "Permission required",
    allowPhotosAccess: "Please allow access to your photos",
    retry: "Retry",
    settings: "Settings",
    disabled: "Disabled",
  },
  ar: {
    addPhoto: "أضف صورة",
    addMainPhoto: "أضف الصورة الرئيسية",
    addDescriptionPhoto: "أضف صورة",
    changePhoto: "تغيير الصورة",
    deletePhoto: "حذف الصورة",
    confirmDelete: "هل أنت متأكد أنك تريد حذف هذه الصورة؟",
    cancel: "إلغاء",
    delete: "حذف",
    uploadingImage: "جاري تحميل الصورة...",
    deletingImage: "جاري حذف الصورة...",
    additionalPhotos: "صور إضافية",
    tapForOptions: "اضغط للخيارات",
    options: "خيارات",
    photoOptions: "خيارات الصورة",
    chooseAction: "اختر إجراءً",
    uploadFailed: "فشل في التحميل",
    failedToUploadImage: "فشل في تحميل الصورة، حاول مرة أخرى.",
    error: "خطأ",
    failedToPickImage: "فشل في اختيار الصورة",
    permissionRequired: "يتطلب إذنًا",
    allowPhotosAccess: "يرجى السماح بالوصول إلى الصور",
    retry: "إعادة المحاولة",
    settings: "الإعدادات",
    disabled: "معطّل",
  },
  fr: {
    addPhoto: "Ajouter une photo",
    addMainPhoto: "Ajouter la photo principale",
    addDescriptionPhoto: "Ajouter une photo",
    changePhoto: "Changer la photo",
    deletePhoto: "Supprimer la photo",
    confirmDelete: "Êtes-vous sûr de vouloir supprimer cette photo ?",
    cancel: "Annuler",
    delete: "Supprimer",
    uploadingImage: "Téléchargement de l'image...",
    deletingImage: "Suppression de l'image...",
    additionalPhotos: "Photos supplémentaires",
    tapForOptions: "Appuyez pour les options",
    options: "Options",
    photoOptions: "Options de photo",
    chooseAction: "Choisissez une action",
    uploadFailed: "Échec du téléchargement",
    failedToUploadImage:
      "Échec du téléchargement de l'image. Veuillez réessayer.",
    error: "Erreur",
    failedToPickImage: "Échec de la sélection de l'image",
    permissionRequired: "Autorisation requise",
    allowPhotosAccess: "Veuillez autoriser l'accès à vos photos",
    retry: "Réessayer",
    settings: "Paramètres",
    disabled: "Désactivé",
  },
};

export const formLabels = {
  en: {
    title: "Post Your Ad",
    city: "Select City",
    category1: "Main Category",
    category2: "Sub Category",
    category3: "Specific Item",
    language: "Language",
  },
  ar: {
    title: "انشر إعلانك",
    city: "اختر المدينة",
    category1: "الفئة الرئيسية",
    category2: "الفئة الفرعية",
    category3: "العنصر المحدد",
    language: "اللغة",
  },
  fr: {
    title: "Publier votre annonce",
    city: "Sélectionner la ville",
    category1: "Catégorie principale",
    category2: "Sous-catégorie",
    category3: "Article spécifique",
    language: "Langue",
  },
};

// Validation translations
export const validationTranslations = {
  ar: {
    validationError: "حقل مطلوب مفقود",
    pleaseFillIn: "يرجى ملء",
    productName: "اسم المنتج",
    description: "الوصف",
    price: "السعر",
    mainPhoto: "الصورة الرئيسية",
    city: "المدينة",
    mainCategory: "الفئة الرئيسية",
  },
  en: {
    validationError: "Missing Required Field",
    pleaseFillIn: "Please fill in",
    productName: "Product Name",
    description: "Description",
    price: "Price",
    mainPhoto: "Main Photo",
    city: "City",
    mainCategory: "Main Category",
  },
  fr: {
    validationError: "Champ requis manquant",
    pleaseFillIn: "Veuillez remplir",
    productName: "Nom du produit",
    description: "Description",
    price: "Prix",
    mainPhoto: "Photo principale",
    city: "Ville",
    mainCategory: "Catégorie principale",
  },
};

// Complete translations object for CustomCancelModal
export const modalTranslations = {
  en: {
    cancel: "Cancel",
    cancelConfirmation:
      "Are you sure you want to cancel? All changes will be lost.",
    continueEditing: "Continue Editing",
    discardChanges: "Discard Changes",
    deleting: "Deleting...",
  },

  ar: {
    cancel: "إلغاء",
    cancelConfirmation:
      "هل أنت متأكد من أنك تريد الإلغاء؟ ستفقد جميع التغييرات.",
    continueEditing: "متابعة التعديل",
    discardChanges: "تجاهل التغييرات",
    deleting: "جاري الحذف...",
  },

  fr: {
    cancel: "Annuler",
    cancelConfirmation:
      "Êtes-vous sûr de vouloir annuler ? Toutes les modifications seront perdues.",
    continueEditing: "Continuer l'édition",
    discardChanges: "Ignorer les modifications",
    deleting: "Suppression...",
  },
};
