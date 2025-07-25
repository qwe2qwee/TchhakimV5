export const translationMain = {
  en: {
    signIn: "Sign In",
    signUp: "Sign Up",
  },
  ar: {
    signIn: "تسجيل الدخول",
    signUp: "تسجيل",
  },
  fr: {
    signIn: "Se Connecter",
    signUp: "S'inscrire",
  },
};

// Login Page

export const guestModeHelp = {
  en: "You're currently browsing as a guest. Sign up to access all features.",
  ar: "أنت تتصفح حاليًا كضيف. سجّل حسابًا للوصول إلى جميع الميزات.",
  fr: "Vous naviguez actuellement en tant qu'invité. Inscrivez-vous pour accéder à toutes les fonctionnalités.",
};

export const translationLogin = {
  ar: {
    login: "تسجيل الدخول",
    passwordPlaceholder: "كلمة المرور",
    forgotPassword: "نسيت كلمة المرور؟",
    guestLogin: "دخول كضيف",
    guestModeHelp: "يمكنك تصفح التطبيق كضيف بدون إنشاء حساب",

    // Enhanced error messages
    invalidEmail: "يرجى إدخال عنوان بريد إلكتروني صحيح",
    invalidPassword: "كلمة المرور يجب أن تكون 6 أحرف على الأقل",
    loginFailed: "فشل تسجيل الدخول. يرجى المحاولة مرة أخرى",
    invalidCredentials: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
    emailNotConfirmed: "يرجى تأكيد عنوان بريدك الإلكتروني قبل تسجيل الدخول",
    tooManyRequests:
      "محاولات دخول كثيرة. يرجى الانتظار قليلاً والمحاولة مرة أخرى",
    unexpectedError: "حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى",

    // Success messages
    welcomeBack: "مرحباً بعودتك!",
    guestWelcome: "مرحباً! أنت تتصفح كضيف",

    // Guest session errors
    guestSessionFailed: "فشل في إنشاء جلسة ضيف",
    guestSessionError: "فشل في إنشاء جلسة ضيف. يرجى المحاولة مرة أخرى",

    // Forgot password dialog
    resetPassword: "إعادة تعيين كلمة المرور",
    sendResetLink: "إرسال رابط إعادة التعيين إلى",
    cancel: "إلغاء",
    send: "إرسال",
    info: "معلومة",
    resetPasswordComingSoon: "ستتوفر ميزة إعادة تعيين كلمة المرور قريباً",
    emailRequired: "البريد الإلكتروني مطلوب",
    enterEmailFirst:
      "يرجى إدخال عنوان بريدك الإلكتروني أولاً، ثم جرب نسيت كلمة المرور",

    // Loading states
    signingIn: "جاري تسجيل الدخول...",
    connectingAsGuest: "جاري الاتصال كضيف...",
  },

  en: {
    login: "Sign In",
    passwordPlaceholder: "Password",
    forgotPassword: "Forgot Password?",
    guestLogin: "Continue as Guest",
    guestModeHelp:
      "You can browse the app as a guest without creating an account",

    // Enhanced error messages
    invalidEmail: "Please enter a valid email address",
    invalidPassword: "Password must be at least 6 characters",
    loginFailed: "Login failed. Please try again",
    invalidCredentials:
      "Invalid email or password. Please check your credentials",
    emailNotConfirmed: "Please verify your email address before signing in",
    tooManyRequests:
      "Too many login attempts. Please wait a moment and try again",
    unexpectedError: "An unexpected error occurred. Please try again",

    // Success messages
    welcomeBack: "Welcome back!",
    guestWelcome: "Welcome! You're browsing as a guest",

    // Guest session errors
    guestSessionFailed: "Failed to create guest session",
    guestSessionError: "Failed to create guest session. Please try again",

    // Forgot password dialog
    resetPassword: "Reset Password",
    sendResetLink: "Send password reset link to",
    cancel: "Cancel",
    send: "Send",
    info: "Info",
    resetPasswordComingSoon:
      "Password reset functionality will be implemented soon",
    emailRequired: "Email Required",
    enterEmailFirst:
      "Please enter your email address first, then try forgot password",

    // Loading states
    signingIn: "Signing in...",
    connectingAsGuest: "Connecting as guest...",
  },

  fr: {
    login: "Se connecter",
    passwordPlaceholder: "Mot de passe",
    forgotPassword: "Mot de passe oublié ?",
    guestLogin: "Continuer en tant qu'invité",
    guestModeHelp:
      "Vous pouvez parcourir l'application en tant qu'invité sans créer de compte",

    // Enhanced error messages
    invalidEmail: "Veuillez saisir une adresse e-mail valide",
    invalidPassword: "Le mot de passe doit contenir au moins 6 caractères",
    loginFailed: "Échec de la connexion. Veuillez réessayer",
    invalidCredentials:
      "E-mail ou mot de passe invalide. Veuillez vérifier vos identifiants",
    emailNotConfirmed:
      "Veuillez vérifier votre adresse e-mail avant de vous connecter",
    tooManyRequests:
      "Trop de tentatives de connexion. Veuillez patienter et réessayer",
    unexpectedError: "Une erreur inattendue s'est produite. Veuillez réessayer",

    // Success messages
    welcomeBack: "Bon retour !",
    guestWelcome: "Bienvenue ! Vous naviguez en tant qu'invité",

    // Guest session errors
    guestSessionFailed: "Impossible de créer une session invité",
    guestSessionError:
      "Impossible de créer une session invité. Veuillez réessayer",

    // Forgot password dialog
    resetPassword: "Réinitialiser le mot de passe",
    sendResetLink: "Envoyer le lien de réinitialisation à",
    cancel: "Annuler",
    send: "Envoyer",
    info: "Info",
    resetPasswordComingSoon:
      "La fonctionnalité de réinitialisation du mot de passe sera bientôt disponible",
    emailRequired: "E-mail requis",
    enterEmailFirst:
      "Veuillez d'abord saisir votre adresse e-mail, puis essayez mot de passe oublié",

    // Loading states
    signingIn: "Connexion en cours...",
    connectingAsGuest: "Connexion en tant qu'invité...",
  },
};

export const translationSignUp = {
  en: {
    // Form placeholders
    namePlaceholder: "Name",
    emailPlaceholder: "Email",
    phonePlaceholder: "Phone Number",
    passwordPlaceholder: "Password",
    confirmPasswordPlaceholder: "Confirm Password",
    creatingAccount: "Creating Account...",

    // Error messages for form validation
    nameRequired: "Name is required",
    phoneRequired: "Phone number is required",
    passwordTooShort: "Password must be at least 6 characters",

    // Form actions
    signUp: "Sign Up",

    // Agreement text
    agreeText: "I agree to the terms and",
    policiesText: "policies",

    // Success messages
    AccountCreated: "Account Created Successfully!",
    signupWelcome: "Welcome to your app 👋",
    accountVerified: "Account Verified Successfully!",
    accountVerifiedMsg: "Welcome! Your account has been created and verified.",

    // Error messages
    fieldError: "Please fill in all fields.",
    passwordMismatch: "Passwords do not match.",
    invalidEmail: "Invalid email format.",
    phoneExists: "Phone number is already registered. Please use another.",
    emailExists: "Email is already registered. Please use another.",
    signupError: "An error occurred during registration. Please try again.",
    signUpFailed: "Sign Up Failed",
    signUpFailedMessage: "Failed to create account. Please try again.",
    verificationFailed: "Verification Failed",
    invalidCode: "Invalid or expired code. Please try again.",
    unexpectedError: "Unexpected Error",
    unexpectedErrorMsg: "An unexpected error occurred. Please try again.",
    verificationError: "Verification Error",

    // Verification related
    verificationCodeSent: "Verification Code Sent!",
    checkEmailForCode: "Please check your email for the verification code.",

    // Resend functionality
    resendFailed: "Resend Failed",
    resendFailedMsg: "Failed to resend verification code. Please try again.",
    resendSuccess: "Code Resent",
    resendSuccessMsg: "A new verification code has been sent to your email.",

    // Progress
    accountSetup: "Account Setup",
  },

  ar: {
    // Form placeholders
    namePlaceholder: "الاسم",
    emailPlaceholder: "البريد الإلكتروني",
    phonePlaceholder: "رقم الجوال",
    passwordPlaceholder: "كلمة المرور",
    confirmPasswordPlaceholder: "تأكيد كلمة المرور",
    creatingAccount: "جاري انشاء الحساب...",
    nameRequired: "الاسم مطلوب",
    phoneRequired: "رقم الجوال مطلوب",
    passwordTooShort: "يجب أن تتكون كلمة المرور من 6 أحرف على الأقل",

    // Form actions
    signUp: "تسجيل",

    // Agreement text
    agreeText: "أوافق على الشروط و",
    policiesText: "السياسات",

    // Success messages
    AccountCreated: "تم إنشاء الحساب بنجاح!",
    signupWelcome: "مرحبًا بك في تطبيقك 👋",
    accountVerified: "تم التحقق من الحساب بنجاح!",
    accountVerifiedMsg: "مرحبًا بك! تم إنشاء وتفعيل حسابك.",

    // Error messages
    fieldError: "يرجى ملء جميع الحقول.",
    passwordMismatch: "كلمات المرور غير متطابقة.",
    invalidEmail: "تنسيق البريد الإلكتروني غير صحيح.",
    phoneExists: "رقم الهاتف مسجل بالفعل. الرجاء استخدام رقم آخر.",
    emailExists: "البريد الإلكتروني مسجل بالفعل. الرجاء استخدام بريد آخر.",
    signupError: "حدث خطأ أثناء تسجيل الحساب. حاول مرة أخرى.",
    signUpFailed: "فشل التسجيل",
    signUpFailedMessage: "تعذر إنشاء الحساب. حاول مرة أخرى.",
    verificationFailed: "فشل التحقق",
    invalidCode: "رمز غير صحيح أو منتهي الصلاحية. حاول مرة أخرى.",
    unexpectedError: "خطأ غير متوقع",
    unexpectedErrorMsg: "حدث خطأ غير متوقع. حاول مرة أخرى.",
    verificationError: "خطأ في التحقق",

    // Verification related
    verificationCodeSent: "تم إرسال رمز التحقق!",
    checkEmailForCode: "يرجى التحقق من بريدك الإلكتروني للحصول على رمز التحقق.",

    // Resend functionality
    resendFailed: "فشل إعادة الإرسال",
    resendFailedMsg: "تعذر إرسال رمز التحقق. حاول مرة أخرى.",
    resendSuccess: "تم إرسال الرمز",
    resendSuccessMsg: "تم إرسال رمز تحقق جديد إلى بريدك الإلكتروني.",

    // Progress
    accountSetup: "إعداد الحساب",
  },

  fr: {
    // Form placeholders
    namePlaceholder: "Nom",
    emailPlaceholder: "E-mail",
    phonePlaceholder: "Numéro de téléphone",
    passwordPlaceholder: "Mot de passe",
    confirmPasswordPlaceholder: "Confirmez le mot de passe",

    // Form actions
    signUp: "S'inscrire",

    creatingAccount: "Création de compte...",

    // Agreement text
    agreeText: "J'accepte les termes et",
    policiesText: "politiques",

    // Success messages
    AccountCreated: "Compte créé avec succès!",
    signupWelcome: "Bienvenue dans votre application 👋",
    accountVerified: "Compte vérifié avec succès!",
    accountVerifiedMsg: "Bienvenue! Votre compte a été créé et vérifié.",
    nameRequired: "Le nom est requis",
    phoneRequired: "Le numéro de téléphone est requis",
    passwordTooShort: "Le mot de passe doit contenir au moins 6 caractères",

    // Error messages
    fieldError: "Veuillez remplir tous les champs.",
    passwordMismatch: "Les mots de passe ne correspondent pas.",
    invalidEmail: "Format de l'email invalide.",
    phoneExists:
      "Numéro de téléphone déjà enregistré. Veuillez en utiliser un autre.",
    emailExists: "E-mail déjà enregistré. Veuillez en utiliser un autre.",
    signupError: "Une erreur s'est produite lors de l'inscription. Réessayez.",
    signUpFailed: "Échec de l'inscription",
    signUpFailedMessage: "La création du compte a échoué. Veuillez réessayer.",
    verificationFailed: "Échec de la vérification",
    invalidCode: "Code invalide ou expiré. Veuillez réessayer.",
    unexpectedError: "Erreur inattendue",
    unexpectedErrorMsg:
      "Une erreur inattendue s'est produite. Veuillez réessayer.",
    verificationError: "Erreur de vérification",

    // Verification related
    verificationCodeSent: "Code de vérification envoyé!",
    checkEmailForCode:
      "Veuillez vérifier votre e-mail pour le code de vérification.",

    // Resend functionality
    resendFailed: "Échec de la réexpédition",
    resendFailedMsg:
      "Impossible de renvoyer le code de vérification. Veuillez réessayer.",
    resendSuccess: "Code renvoyé",
    resendSuccessMsg:
      "Un nouveau code de vérification a été envoyé à votre e-mail.",

    // Progress
    accountSetup: "Configuration du compte",
  },
};
// AuthLang.ts

export const translationModal = {
  en: {
    // CodeModal keys:
    verifyEmailTitle: "Verify Your Email",
    verifyEmailDescription: "We've sent a 6-digit code to {{email}}",
    verifyCodeButton: "Verify Code",
    verifyingText: "Verifying...",
    cancelVerificationTitle: "Cancel Verification",
    cancelVerificationMessage:
      "Are you sure you want to cancel? You'll need to start the signup process again.",
    continueVerification: "Continue Verification",
    cancelButton: "Cancel",
    resendAvailableIn: "Resend available in {{time}}",
    resendCodeButton: "Resend Verification Code",
    sendingNewCode: "Sending new code...",
    newCodeSentSuccess: "New verification code sent successfully!",
    resendFailed: "Failed to resend verification code",
    havingTrouble:
      "Having trouble? Check your spam folder or contact support for assistance.",

    // أضفها داخل كل لغة (en, ar, fr) حسب الترجمة:

    invalidCodeError: "Please enter a valid 6-digit code",
    missingDataError: "Missing email data. Please try again.",
    blockedError: "Too many attempts. Please wait before trying again.",
    tooManyAttemptsError:
      "Too many failed attempts. Please wait 5 minutes before trying again.",
    verificationFailed: "Verification Failed",
    accountVerified: "Account Verified",
    welcomeMessage: "Welcome! Your account has been created successfully.",
    unexpectedError: "An unexpected error occurred. Please try again.",
    verificationError: "Verification Error",
    codeSent: "Code Sent",
    newCodeSent: "New verification code sent to {{email}}",
    resendFailedMessage: "Please try again later.",
    blockedButton: "Blocked",
    attemptsRemaining: "{{count}} attempts remaining",
    blockedMessage: "Account temporarily blocked. Try again in {{time}}",
    blockedResendMessage: "Resend blocked. Try again in {{time}}",
    goBackButton: "Go back",
  },
  ar: {
    // CodeModal keys:
    verifyEmailTitle: "تحقق من بريدك الإلكتروني",
    verifyEmailDescription: "لقد أرسلنا رمزًا مكونًا من 6 أرقام إلى {{email}}",
    verifyCodeButton: "تحقق من الرمز",
    verifyingText: "جارٍ التحقق...",
    cancelVerificationTitle: "إلغاء التحقق",
    cancelVerificationMessage:
      "هل أنت متأكد أنك تريد الإلغاء؟ ستحتاج إلى بدء عملية التسجيل من جديد.",
    continueVerification: "متابعة التحقق",
    cancelButton: "إلغاء",
    resendAvailableIn: "إعادة الإرسال متاح بعد {{time}}",
    resendCodeButton: "إعادة إرسال رمز التحقق",
    sendingNewCode: "جارٍ إرسال رمز جديد...",
    newCodeSentSuccess: "تم إرسال رمز التحقق الجديد بنجاح!",
    resendFailed: "فشل في إعادة إرسال رمز التحقق",
    havingTrouble:
      "تواجه مشكلة؟ تحقق من مجلد الرسائل غير الهامة أو اتصل بالدعم للمساعدة.",
    invalidCodeError: "يرجى إدخال رمز صحيح مكون من 6 أرقام",
    missingDataError: "بيانات البريد الإلكتروني غير متوفرة. حاول مرة أخرى.",
    blockedError: "عدد محاولات كبير. يرجى الانتظار قبل المحاولة مجددًا.",
    tooManyAttemptsError:
      "عدد كبير من المحاولات الفاشلة. انتظر 5 دقائق قبل المحاولة مجددًا.",
    verificationFailed: "فشل التحقق",
    accountVerified: "تم التحقق من الحساب",
    welcomeMessage: "مرحبًا! تم إنشاء حسابك بنجاح.",
    unexpectedError: "حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.",
    verificationError: "خطأ في التحقق",
    codeSent: "تم إرسال الرمز",
    newCodeSent: "تم إرسال رمز تحقق جديد إلى {{email}}",
    resendFailedMessage: "يرجى المحاولة لاحقًا.",
    blockedButton: "محظور",
    attemptsRemaining: "المتبقي {{count}} محاولة",
    blockedMessage: "تم حظر الحساب مؤقتًا. حاول مرة أخرى خلال {{time}}",
    blockedResendMessage: "إعادة الإرسال محظورة. حاول مرة أخرى خلال {{time}}",
    goBackButton: "رجوع",
  },
  fr: {
    // CodeModal keys:
    verifyEmailTitle: "Vérifiez votre e-mail",
    verifyEmailDescription:
      "Nous avons envoyé un code à 6 chiffres à {{email}}",
    verifyCodeButton: "Vérifier le code",
    verifyingText: "Vérification...",
    cancelVerificationTitle: "Annuler la vérification",
    cancelVerificationMessage:
      "Êtes-vous sûr de vouloir annuler ? Vous devrez recommencer le processus d'inscription.",
    continueVerification: "Continuer la vérification",
    cancelButton: "Annuler",
    resendAvailableIn: "Réenvoi disponible dans {{time}}",
    resendCodeButton: "Renvoyer le code de vérification",
    sendingNewCode: "Envoi d'un nouveau code...",
    newCodeSentSuccess: "Nouveau code de vérification envoyé avec succès !",
    resendFailed: "Échec de la réexpédition du code de vérification",
    havingTrouble:
      "Vous avez des problèmes ? Vérifiez votre dossier spam ou contactez le support pour obtenir de l'aide.",
    invalidCodeError: "Veuillez entrer un code valide de 6 chiffres",
    missingDataError: "Données e-mail manquantes. Veuillez réessayer.",
    blockedError: "Trop de tentatives. Veuillez patienter avant de réessayer.",
    tooManyAttemptsError: "Trop d’échecs. Réessayez dans 5 minutes.",
    verificationFailed: "Échec de la vérification",
    accountVerified: "Compte vérifié",
    welcomeMessage: "Bienvenue ! Votre compte a été créé avec succès.",
    unexpectedError:
      "Une erreur inattendue s'est produite. Veuillez réessayer.",
    verificationError: "Erreur de vérification",
    codeSent: "Code envoyé",
    newCodeSent: "Nouveau code de vérification envoyé à {{email}}",
    resendFailedMessage: "Veuillez réessayer plus tard.",
    blockedButton: "Bloqué",
    attemptsRemaining: "Il reste {{count}} tentative(s)",
    blockedMessage: "Compte temporairement bloqué. Réessayez dans {{time}}",
    blockedResendMessage: "Renvoi bloqué. Réessayez dans {{time}}",
    goBackButton: "Retour",
  },
};

export const otpErrorMessages = {
  default: {
    ar: "فشل في التحقق من الكود",
    en: "OTP verification failed",
    fr: "Échec de la vérification du code",
  },
  expired: {
    ar: "انتهت صلاحية الكود. يرجى طلب كود جديد.",
    en: "The code has expired. Please request a new one.",
    fr: "Le code a expiré. Veuillez en demander un nouveau.",
  },
  invalid: {
    ar: "الكود غير صحيح. يرجى المحاولة مرة أخرى.",
    en: "Invalid code. Please try again.",
    fr: "Code invalide. Veuillez réessayer.",
  },
  rate_limit: {
    ar: "عدد كبير من المحاولات. يرجى المحاولة لاحقاً.",
    en: "Too many attempts. Please try again later.",
    fr: "Trop de tentatives. Veuillez réessayer plus tard.",
  },
  no_user_data: {
    ar: "لم يتم إرجاع بيانات المستخدم بعد التحقق.",
    en: "User data was not returned after verification.",
    fr: "Les données utilisateur n'ont pas été renvoyées après vérification.",
  },
  insert_error: {
    ar: "فشل في إنشاء الملف الشخصي",
    en: "Failed to create profile",
    fr: "Échec de la création du profil",
  },
  user_exists: {
    ar: "المستخدم موجود مسبقاً",
    en: "User already exists",
    fr: "L'utilisateur existe déjà",
  },
  missing_data: {
    ar: "بيانات مطلوبة مفقودة",
    en: "Required data is missing",
    fr: "Des données obligatoires sont manquantes",
  },
  invalid_user_data: {
    ar: "بيانات المستخدم غير صحيحة",
    en: "Invalid user data",
    fr: "Données utilisateur invalides",
  },
  user_verification_failed: {
    ar: "فشل في التحقق من المستخدم الموجود",
    en: "Failed to verify existing user",
    fr: "Échec de la vérification de l'utilisateur existant",
  },
  name_required: {
    ar: "الاسم مطلوب",
    en: "Name is required",
    fr: "Le nom est requis",
  },
  phone_required: {
    ar: "رقم الهاتف مطلوب",
    en: "Phone number is required",
    fr: "Le numéro de téléphone est requis",
  },
  creation_failed: {
    ar: "حدث خطأ أثناء إنشاء الملف الشخصي",
    en: "An error occurred while creating the profile",
    fr: "Une erreur s'est produite lors de la création du profil",
  },
  signup_failed: {
    ar: "حدث خطأ أثناء إكمال التسجيل",
    en: "An error occurred while completing registration",
    fr: "Une erreur s'est produite lors de l'inscription",
  },
  // Newly added error messages
  update_failed: {
    ar: "فشل تحديث بيانات المستخدم",
    en: "Failed to update user data",
    fr: "Échec de la mise à jour des données utilisateur",
  },
  fetch_error: {
    ar: "فشل في جلب البيانات",
    en: "Failed to fetch data",
    fr: "Échec de la récupération des données",
  },
  network_error: {
    ar: "خطأ في الاتصال بالشبكة",
    en: "Network connection error",
    fr: "Erreur de connexion réseau",
  },
  validation_error: {
    ar: "خطأ في التحقق من البيانات",
    en: "Data validation error",
    fr: "Erreur de validation des données",
  },
  password_reset_failed: {
    ar: "فشل إعادة تعيين كلمة المرور",
    en: "Password reset failed",
    fr: "Échec de la réinitialisation du mot de passe",
  },
  signout_failed: {
    ar: "فشل في تسجيل الخروج",
    en: "Sign out failed",
    fr: "Échec de la déconnexion",
  },
  follow_failed: {
    ar: "فشل في متابعة المستخدم",
    en: "Failed to follow user",
    fr: "Échec du suivi de l'utilisateur",
  },
  unfollow_failed: {
    ar: "فشل في إلغاء متابعة المستخدم",
    en: "Failed to unfollow user",
    fr: "Échec de l'arrêt du suivi de l'utilisateur",
  },
  registration_error: {
    ar: "خطأ في التسجيل",
    en: "Registration error",
    fr: "Erreur d'inscription",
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
  resend_failed: {
    ar: "فشل إعادة الإرسال",
    en: "Resend failed",
    fr: "Échec de la renvoi",
  },
  send_failed: {
    ar: "فشل في الإرسال",
    en: "Sending failed",
    fr: "Échec de l'envoi",
  },
};
export const profileErrorMessages = {
  insert_error: {
    ar: "فشل في إنشاء الملف الشخصي",
    en: "Failed to create profile",
    fr: "Échec de la création du profil",
  },
  user_exists: {
    ar: "المستخدم موجود مسبقاً",
    en: "User already exists",
    fr: "L'utilisateur existe déjà",
  },
  missing_data: {
    ar: "بيانات مطلوبة مفقودة",
    en: "Required data is missing",
    fr: "Des données obligatoires sont manquantes",
  },
  invalid_user_data: {
    ar: "بيانات المستخدم غير صحيحة",
    en: "Invalid user data",
    fr: "Données utilisateur invalides",
  },
  user_verification_failed: {
    ar: "فشل في التحقق من المستخدم الموجود",
    en: "Failed to verify existing user",
    fr: "Échec de la vérification de l'utilisateur existant",
  },
  name_required: {
    ar: "الاسم مطلوب",
    en: "Name is required",
    fr: "Le nom est requis",
  },
  phone_required: {
    ar: "رقم الهاتف مطلوب",
    en: "Phone number is required",
    fr: "Le numéro de téléphone est requis",
  },
  creation_failed: {
    ar: "حدث خطأ أثناء إنشاء الملف الشخصي",
    en: "An error occurred while creating the profile",
    fr: "Une erreur s'est produite lors de la création du profil",
  },
  signup_failed: {
    ar: "حدث خطأ أثناء إكمال التسجيل",
    en: "An error occurred while completing registration",
    fr: "Une erreur s'est produite lors de l'inscription",
  },
  // Newly added error messages
  update_failed: {
    ar: "فشل تحديث بيانات المستخدم",
    en: "Failed to update user data",
    fr: "Échec de la mise à jour des données utilisateur",
  },
  fetch_error: {
    ar: "فشل في جلب البيانات",
    en: "Failed to fetch data",
    fr: "Échec de la récupération des données",
  },
  network_error: {
    ar: "خطأ في الاتصال بالشبكة",
    en: "Network connection error",
    fr: "Erreur de connexion réseau",
  },
  validation_error: {
    ar: "خطأ في التحقق من البيانات",
    en: "Data validation error",
    fr: "Erreur de validation des données",
  },
  password_reset_failed: {
    ar: "فشل إعادة تعيين كلمة المرور",
    en: "Password reset failed",
    fr: "Échec de la réinitialisation du mot de passe",
  },
  signout_failed: {
    ar: "فشل في تسجيل الخروج",
    en: "Sign out failed",
    fr: "Échec de la déconnexion",
  },
  follow_failed: {
    ar: "فشل في متابعة المستخدم",
    en: "Failed to follow user",
    fr: "Échec du suivi de l'utilisateur",
  },
  unfollow_failed: {
    ar: "فشل في إلغاء متابعة المستخدم",
    en: "Failed to unfollow user",
    fr: "Échec de l'arrêt du suivi de l'utilisateur",
  },
  no_user_data: {
    ar: "لم يتم إرجاع بيانات المستخدم",
    en: "User data was not returned",
    fr: "Les données utilisateur n'ont pas été renvoyées",
  },
  rate_limit: {
    ar: "تم تجاوز الحد المسموح",
    en: "Rate limit exceeded",
    fr: "Limite de taux dépassée",
  },
  expired: {
    ar: "انتهت صلاحية الرمز",
    en: "Code has expired",
    fr: "Le code a expiré",
  },
  invalid: {
    ar: "رمز غير صحيح",
    en: "Invalid code",
    fr: "Code invalide",
  },
  resend_failed: {
    ar: "فشل إعادة الإرسال",
    en: "Resend failed",
    fr: "Échec de la renvoi",
  },
  send_failed: {
    ar: "فشل في الإرسال",
    en: "Sending failed",
    fr: "Échec de l'envoi",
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
  registration_error: {
    ar: "خطأ في التسجيل",
    en: "Registration error",
    fr: "Erreur d'inscription",
  },
  default: {
    ar: "حدث خطأ غير متوقع",
    en: "An unexpected error occurred",
    fr: "Une erreur inattendue s'est produite",
  },
};

export const signInErrorMessages = {
  default: {
    ar: "فشل في تسجيل الدخول",
    en: "Sign-in failed",
    fr: "Échec de la connexion",
  },
  invalid_credentials: {
    ar: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
    en: "Invalid email or password",
    fr: "Adresse e-mail ou mot de passe invalide",
  },
  user_not_found: {
    ar: "المستخدم غير موجود",
    en: "User not found",
    fr: "Utilisateur non trouvé",
  },
  email_required: {
    ar: "البريد الإلكتروني مطلوب",
    en: "Email is required",
    fr: "L'adresse e-mail est requise",
  },
  password_required: {
    ar: "كلمة المرور مطلوبة",
    en: "Password is required",
    fr: "Le mot de passe est requis",
  },
  rate_limit: {
    ar: "عدد كبير من المحاولات. يرجى المحاولة لاحقاً.",
    en: "Too many attempts. Please try again later.",
    fr: "Trop de tentatives. Veuillez réessayer plus tard.",
  },
};

export const translationForgotPassword = {
  en: {
    title: "Reset Password",
    subtitle:
      "Enter your email and we'll send you a code to reset your password",
    emailLabel: "Email",
    emailPlaceholder: "Enter your email",
    sendCode: "Send Reset Code",
    sending: "Sending...",
    backToLogin: "Log in",
    rememberPassword: "Remembered your password?",
    errorEmptyEmail: "Please enter your email",
  },
  ar: {
    title: "استعادة كلمة المرور",
    subtitle: "أدخل بريدك الإلكتروني وسنرسل لك كود إعادة تعيين كلمة المرور",
    emailLabel: "البريد الإلكتروني",
    emailPlaceholder: "أدخل بريدك الإلكتروني",
    sendCode: "إرسال كود إعادة التعيين",
    sending: "جارٍ الإرسال...",
    backToLogin: "تسجيل الدخول",
    rememberPassword: "تذكرت كلمة المرور؟",
    errorEmptyEmail: "يرجى إدخال البريد الإلكتروني",
  },
  fr: {
    title: "Réinitialiser le mot de passe",
    subtitle:
      "Entrez votre e-mail et nous vous enverrons un code pour le réinitialiser",
    emailLabel: "E-mail",
    emailPlaceholder: "Entrez votre e-mail",
    sendCode: "Envoyer le code de réinitialisation",
    sending: "Envoi...",
    backToLogin: "Se connecter",
    rememberPassword: "Vous vous souvenez du mot de passe ?",
    errorEmptyEmail: "Veuillez entrer votre e-mail",
  },
};

export const translationNewPassword = {
  ar: {
    title: "إعادة تعيين كلمة المرور",
    subtitle: "اختر كلمة مرور قوية وآمنة لحماية حسابك",
    passwordLabel: "كلمة المرور الجديدة",
    confirmLabel: "تأكيد كلمة المرور",
    passwordPlaceholder: "أدخل كلمة المرور الجديدة",
    confirmPlaceholder: "أعد إدخال كلمة المرور",
    passwordMatch: "كلمتا المرور متطابقتان",
    passwordNotMatch: "كلمتا المرور غير متطابقتين",
    requirementsTitle: "مطلوب:",
    resetButton: "إعادة تعيين كلمة المرور",
    resetting: "جارٍ إعادة التعيين...",
    errorEmpty: "يرجى إدخال كلمة المرور الجديدة",
    errorNotMatch: "كلمتا المرور غير متطابقتين",
    errorTooShort: "كلمة المرور يجب أن تكون 6 أحرف على الأقل",
    footerText: "تم إعادة تعيين كلمة المرور بنجاح؟",
    loginLink: "تسجيل الدخول",
    strengthWeak: "ضعيفة",
    strengthMedium: "متوسطة",
    strengthStrong: "قوية",
    strengthVeryStrong: "قوية جداً",
    feedbackLength: "8 أحرف على الأقل",
    feedbackUpper: "حرف كبير",
    feedbackLower: "حرف صغير",
    feedbackNumber: "رقم",
    feedbackSymbol: "رمز خاص",
  },
  en: {
    title: "Reset Your Password",
    subtitle: "Choose a strong and secure password to protect your account",
    passwordLabel: "New Password",
    confirmLabel: "Confirm Password",
    passwordPlaceholder: "Enter new password",
    confirmPlaceholder: "Re-enter password",
    passwordMatch: "Passwords match",
    passwordNotMatch: "Passwords do not match",
    requirementsTitle: "Required:",
    resetButton: "Reset Password",
    resetting: "Resetting...",
    errorEmpty: "Please enter your new password",
    errorNotMatch: "Passwords do not match",
    errorTooShort: "Password must be at least 6 characters",
    footerText: "Password reset successfully?",
    loginLink: "Log in",
    strengthWeak: "Weak",
    strengthMedium: "Medium",
    strengthStrong: "Strong",
    strengthVeryStrong: "Very Strong",
    feedbackLength: "At least 8 characters",
    feedbackUpper: "Uppercase letter",
    feedbackLower: "Lowercase letter",
    feedbackNumber: "Number",
    feedbackSymbol: "Special character",
  },
  fr: {
    title: "Réinitialisez votre mot de passe",
    subtitle:
      "Choisissez un mot de passe fort et sécurisé pour protéger votre compte",
    passwordLabel: "Nouveau mot de passe",
    confirmLabel: "Confirmer le mot de passe",
    passwordPlaceholder: "Entrez le nouveau mot de passe",
    confirmPlaceholder: "Confirmez le mot de passe",
    passwordMatch: "Les mots de passe correspondent",
    passwordNotMatch: "Les mots de passe ne correspondent pas",
    requirementsTitle: "Requis :",
    resetButton: "Réinitialiser le mot de passe",
    resetting: "Réinitialisation...",
    errorEmpty: "Veuillez entrer un nouveau mot de passe",
    errorNotMatch: "Les mots de passe ne correspondent pas",
    errorTooShort: "Le mot de passe doit comporter au moins 6 caractères",
    footerText: "Mot de passe réinitialisé avec succès ?",
    loginLink: "Se connecter",
    strengthWeak: "Faible",
    strengthMedium: "Moyen",
    strengthStrong: "Fort",
    strengthVeryStrong: "Très fort",
    feedbackLength: "Au moins 8 caractères",
    feedbackUpper: "Lettre majuscule",
    feedbackLower: "Lettre minuscule",
    feedbackNumber: "Chiffre",
    feedbackSymbol: "Caractère spécial",
  },
};

export const translationVerifyResetOtp = {
  ar: {
    title: "تحقق من رمز إعادة التعيين",
    subtitle:
      "أدخل البريد الإلكتروني ورمز التحقق المكون من 6 أرقام المرسل إليك",
    emailLabel: "البريد الإلكتروني",
    emailPlaceholder: "أدخل بريدك الإلكتروني",
    otpLabel: "كود التحقق",
    otpPlaceholder: "000000",
    otpHelper: (length: number) => `${length}/6 أرقام`,
    verifyButton: "تحقق من الرمز",
    verifying: "جارٍ التحقق...",
    errorEmail: "يرجى إدخال البريد الإلكتروني",
    errorOtp: "يرجى إدخال كود التحقق",
    success: "تم التحقق بنجاح",
    footerText: "لم تستلم الرمز؟ ",
    resend: "إعادة الإرسال",
    otpResent: "تم إرسال الرمز مجددًا",
  },
  en: {
    title: "Verify Reset Code",
    subtitle: "Enter the email and 6-digit code sent to you",
    emailLabel: "Email",
    emailPlaceholder: "Enter your email",
    otpLabel: "Verification Code",
    otpPlaceholder: "000000",
    otpHelper: (length: number) => `${length}/6 digits`,
    verifyButton: "Verify Code",
    verifying: "Verifying...",
    errorEmail: "Please enter your email",
    errorOtp: "Please enter the verification code",
    success: "Verification successful",
    footerText: "Didn't receive the code? ",
    resend: "Resend",
    otpResent: "OTP has been resent",
  },
  fr: {
    title: "Vérifier le code de réinitialisation",
    subtitle:
      "Entrez votre e-mail et le code à 6 chiffres qui vous a été envoyé",
    emailLabel: "E-mail",
    emailPlaceholder: "Entrez votre e-mail",
    otpLabel: "Code de vérification",
    otpPlaceholder: "000000",
    otpHelper: (length: number) => `${length}/6 chiffres`,
    verifyButton: "Vérifier le code",
    verifying: "Vérification en cours...",
    errorEmail: "Veuillez entrer votre e-mail",
    errorOtp: "Veuillez entrer le code de vérification",
    success: "Vérification réussie",
    footerText: "Vous n'avez pas reçu le code ? ",
    resend: "Renvoyer",
    otpResent: "Le code a été renvoyé",
  },
};

// Translation strings for supported locales
export const translationGust = {
  en: {
    defaultTitle: "Sign in to start buying and selling",
    defaultSubtitle:
      "Join our marketplace to buy and sell new and used products safely",
    messageUsers: "Sign in to message other users and start conversations",
    viewProfile: "Sign in to access and manage your profile",
    viewProducts: "Sign in to view and manage your listings",
    signIn: "Sign In",
    signUp: "Sign Up",
    createProduct: "Sign in to list your products for sale",
    manageProducts: "Sign in to manage and update your product listings",
    buyProducts: "Sign in to purchase products and contact sellers",
    viewWishlist: "Sign in to save products to your wishlist",
    signInHint: "Tap to sign in to your account",
    welcomeBack: "Welcome back!",
    joinMarketplace: "Join our marketplace today",
  },
  ar: {
    defaultTitle: "سجل الدخول لبدء البيع والشراء",
    defaultSubtitle:
      "انضم إلى منصتنا لبيع وشراء المنتجات الجديدة والمستعملة بأمان",
    messageUsers: "سجل الدخول لمراسلة المستخدمين الآخرين وبدء المحادثات",
    viewProfile: "سجل الدخول للوصول إلى ملفك الشخصي وإدارته",
    viewProducts: "سجل الدخول لعرض وإدارة منتجاتك المعروضة",
    signIn: "تسجيل الدخول",
    signUp: "إنشاء حساب",
    createProduct: "سجل الدخول لعرض منتجاتك للبيع",
    manageProducts: "سجل الدخول لإدارة وتحديث منتجاتك المعروضة",
    buyProducts: "سجل الدخول لشراء المنتجات والتواصل مع البائعين",
    viewWishlist: "سجل الدخول لحفظ المنتجات في قائمة المفضلة",
    signInHint: "اضغط لتسجيل الدخول إلى حسابك",
    welcomeBack: "أهلاً بعودتك!",
    joinMarketplace: "انضم إلى منصتنا اليوم",
  },
  fr: {
    defaultTitle: "Connectez-vous pour commencer à acheter et vendre",
    defaultSubtitle:
      "Rejoignez notre marketplace pour acheter et vendre des produits neufs et d'occasion en toute sécurité",
    messageUsers:
      "Connectez-vous pour envoyer des messages aux autres utilisateurs et démarrer des conversations",
    viewProfile: "Connectez-vous pour accéder à votre profil et le gérer",
    viewProducts: "Connectez-vous pour voir et gérer vos annonces",
    signIn: "Se Connecter",
    signUp: "S'inscrire",
    createProduct: "Connectez-vous pour mettre vos produits en vente",
    manageProducts:
      "Connectez-vous pour gérer et mettre à jour vos annonces de produits",
    buyProducts:
      "Connectez-vous pour acheter des produits et contacter les vendeurs",
    viewWishlist:
      "Connectez-vous pour sauvegarder des produits dans votre liste de souhaits",
    signInHint: "Appuyez pour vous connecter à votre compte",
    welcomeBack: "Bon retour parmi nous!",
    joinMarketplace: "Rejoignez notre marketplace aujourd'hui",
  },
};

export const onboardingContent = [
  {
    id: 1,
    title: {
      ar: "مرحباً بك في تشكم! 🛒",
      en: "Welcome to Tshakam! 🛒",
      fr: "Bienvenue à Tshakam! 🛒",
    },
    description: {
      ar: "السوق الإلكتروني الأول في تشاد - بيع وشراء جميع السلع الجديدة والمستخدمة بسهولة وأمان",
      en: "Chad's first electronic marketplace - buy and sell all new and used goods easily and safely",
      fr: "Le premier marché électronique du Tchad - achetez et vendez tous les produits neufs et d'occasion facilement et en toute sécurité",
    },
    icon: "🏪",
    bgColor: "#FF6E4E",
    secondaryIcon: "🇹🇩",
    skip: {
      ar: "تخطي",
      en: "Skip",
      fr: "Passer",
    },
  },
  {
    id: 2,
    title: {
      ar: "بيع وشراء بين المستخدمين 🤝",
      en: "Buy and Sell Between Users 🤝",
      fr: "Acheter et Vendre Entre Utilisateurs 🤝",
    },
    description: {
      ar: "تشكم يتيح للمستخدمين بيع وشراء جميع السلع والخدمات والوظائف مباشرة من بعضهم البعض",
      en: "Tshakam allows users to buy and sell all goods, services and jobs directly from each other",
      fr: "Tshakam permet aux utilisateurs d'acheter et de vendre tous les biens, services et emplois directement entre eux",
    },
    icon: "🔄",
    bgColor: "#FF6E4E",
    secondaryIcon: "💼",
  },
  {
    id: 3,
    title: {
      ar: "تواصل مباشر وفوري 💬",
      en: "Direct and Instant Communication 💬",
      fr: "Communication Directe et Instantanée 💬",
    },
    description: {
      ar: "يوفر التطبيق الدردشة والتعليقات الفورية بين المستخدمين للتواصل المباشر مع البائعين والمشترين",
      en: "The app provides instant chat and comments between users for direct communication with sellers and buyers",
      fr: "L'application fournit un chat instantané et des commentaires entre utilisateurs pour une communication directe avec les vendeurs et acheteurs",
    },
    icon: "💬",
    bgColor: "#FF6E4E",
    secondaryIcon: "⚡",
  },
  {
    id: 4,
    title: {
      ar: "واجهات سهلة ومريحة 📱",
      en: "Easy and Comfortable Interfaces 📱",
      fr: "Interfaces Faciles et Confortables 📱",
    },
    description: {
      ar: "تم تصميم التطبيق بواجهات بسيطة وعملية يسهل على جميع المستخدمين استخدامه بكل سهولة",
      en: "The app is designed with simple and practical interfaces that make it easy for all users to use effortlessly",
      fr: "L'application est conçue avec des interfaces simples et pratiques qui permettent à tous les utilisateurs de l'utiliser sans effort",
    },
    icon: "📱",
    bgColor: "#FF6E4E",
    secondaryIcon: "✨",
  },
  {
    id: 5,
    title: {
      ar: "ميزات متقدمة للتسوق 🎯",
      en: "Advanced Shopping Features 🎯",
      fr: "Fonctionnalités Avancées d'Achat 🎯",
    },
    description: {
      ar: "• تقييم وإعجاب بالمنتجات\n• مشاركة السلع مع الأصدقاء\n• بحث جغرافي متقدم\n• إشعارات فورية\n• نظام أمان وخصوصية",
      en: "• Rate and like products\n• Share goods with friends\n• Advanced geographical search\n• Instant notifications\n• Security and privacy system",
      fr: "• Évaluer et aimer les produits\n• Partager des biens avec des amis\n• Recherche géographique avancée\n• Notifications instantanées\n• Système de sécurité et de confidentialité",
    },
    icon: "⭐",
    bgColor: "#FF6E4E",
    secondaryIcon: "🔒",
  },
  {
    id: 6,
    title: {
      ar: "خلق فرص العمل 💼",
      en: "Creating Job Opportunities 💼",
      fr: "Créer des Opportunités d'Emploi 💼",
    },
    description: {
      ar: "تشكم يساعد في خلق فرص عمل للشباب وغيرهم عبر التجارة الإلكترونية ويدعم التوجه الرقمي في تشاد",
      en: "Tshakam helps create job opportunities for youth and others through e-commerce and supports digital transformation in Chad",
      fr: "Tshakam aide à créer des opportunités d'emploi pour les jeunes et autres grâce au commerce électronique et soutient la transformation numérique au Tchad",
    },
    icon: "🚀",
    bgColor: "#FF6E4E",
    secondaryIcon: "💡",
  },
  {
    id: 7,
    title: {
      ar: "ابدأ رحلتك مع تشكم! 🎉",
      en: "Start Your Journey with Tshakam! 🎉",
      fr: "Commencez Votre Voyage avec Tshakam! 🎉",
    },
    description: {
      ar: "انضم إلى آلاف المستخدمين في تشاد واستمتع بتجربة تسوق إلكتروني فريدة وآمنة. ابدأ البيع والشراء الآن!",
      en: "Join thousands of users in Chad and enjoy a unique and safe online shopping experience. Start buying and selling now!",
      fr: "Rejoignez des milliers d'utilisateurs au Tchad et profitez d'une expérience d'achat en ligne unique et sûre. Commencez à acheter et vendre maintenant!",
    },
    icon: "🎊",
    bgColor: "#FF6E4E",
    secondaryIcon: "🛍️",
  },
];
