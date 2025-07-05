export const authErrors = {
  rate_limit: {
    ar: "تم تجاوز الحد المسموح، يرجى الانتظار قبل إعادة المحاولة",
    en: "Rate limit exceeded, please wait before retrying",
    fr: "Limite de requêtes dépassée, veuillez patienter avant de réessayer",
  },
  expired: {
    ar: "انتهت صلاحية الرمز، يرجى طلب رمز جديد",
    en: "Code expired, please request a new one",
    fr: "Le code a expiré, veuillez en demander un nouveau",
  },
  no_user_data: {
    ar: "لم يتم العثور على بيانات المستخدم",
    en: "No user data found",
    fr: "Aucune donnée utilisateur trouvée",
  },
  invalid: {
    ar: "رمز التحقق غير صحيح",
    en: "Invalid verification code",
    fr: "Code de vérification invalide",
  },
  network_error: {
    ar: "حدث خطأ أثناء الإتصال",
    en: "Network error occurred",
    fr: "Une erreur réseau est survenue",
  },
  already_registered: {
    ar: "هذا البريد الإلكتروني مسجل مسبقاً",
    en: "This email is already registered",
    fr: "Cet e-mail est déjà enregistré",
  },
  resend_failed: {
    ar: "فشل إعادة إرسال الرمز",
    en: "Failed to resend the code",
    fr: "Échec de la réexpédition du code",
  },
  send_failed: {
    ar: "فشل إرسال الرمز",
    en: "Failed to send the code",
    fr: "Échec de l'envoi du code",
  },
  invalid_token: {
    ar: "الرمز يجب أن يكون 6 أرقام",
    en: "Token must be 6 digits",
    fr: "Le code doit comporter 6 chiffres",
  },
  user_verification_failed: {
    ar: "فشل في التحقق من المستخدم",
    en: "User verification failed",
    fr: "Échec de la vérification de l'utilisateur",
  },
  default: {
    ar: "حدث خطأ غير متوقع",
    en: "An unexpected error occurred",
    fr: "Une erreur inattendue est survenue",
  },
  invalid_credentials: {
    ar: "بيانات الدخول غير صحيحة",
    en: "Invalid login credentials",
    fr: "Identifiants de connexion invalides",
  },
  user_not_found: {
    ar: "المستخدم غير موجود",
    en: "User not found",
    fr: "Utilisateur non trouvé",
  },
  fetch_error: {
    ar: "فشل في التحقق من المستخدم",
    en: "User verification failed",
    fr: "Échec de la vérification de l'utilisateur",
  },
};

export const profileErrorMessages = {
  phone_required: {
    ar: "رقم الهاتف مطلوب",
    en: "Phone number is required",
    fr: "Le numéro de téléphone est requis",
  },
  name_required: {
    ar: "الاسم مطلوب",
    en: "Name is required",
    fr: "Le nom est requis",
  },
  user_verification_failed: {
    ar: "فشل في التحقق من المستخدم",
    en: "User verification failed",
    fr: "Échec de la vérification de l'utilisateur",
  },
  invalid_user_data: {
    ar: "بيانات المستخدم غير صالحة",
    en: "Invalid user data",
    fr: "Données utilisateur invalides",
  },
  missing_data: {
    ar: "بيانات ناقصة",
    en: "Missing data",
    fr: "Données manquantes",
  },
  user_exists: {
    ar: "المستخدم موجود مسبقاً",
    en: "User already exists",
    fr: "L'utilisateur existe déjà",
  },
  insert_error: {
    ar: "خطأ في إضافة المستخدم",
    en: "Error inserting user",
    fr: "Erreur lors de l'ajout de l'utilisateur",
  },
  fetch_error: {
    ar: "فشل في جلب بيانات المستخدم",
    en: "Failed to fetch user profile",
    fr: "Échec de la récupération du profil utilisateur",
  },
};
