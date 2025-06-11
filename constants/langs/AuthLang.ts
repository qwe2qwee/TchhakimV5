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

export const translationLogin = {
  en: {
    phonePlaceholder: "Phone number",
    passwordPlaceholder: "Password",
    guestModeHelp:
      "Guest mode allows you to browse without creating an account.\nYour data will not be saved between sessions.",

    forgotPassword: "Forgot password?",
    login: "Sign In",
    guestLogin: "Login as Guest",
    errorFields: "Please fill in all required fields.",
    invalidPhone: "Invalid phone number.",
    userNotFound: "User not found for this phone number.",
    loginError: "An error occurred during sign-in. Please try again.",
    loginWelcome: "Welcome to your app 👋",
  },
  ar: {
    phonePlaceholder: "رقم الجوال",
    passwordPlaceholder: "كلمة المرور",
    forgotPassword: "هل نسيت كلمة السر؟",
    login: "تسجيل الدخول",
    guestModeHelp:
      "يتيح لك وضع الضيف التصفح دون إنشاء حساب.\nلن يتم حفظ بياناتك بين الجلسات.",
    guestLogin: "الدخول كزائر",
    errorFields: "الرجاء تعبئة جميع الحقول",
    invalidPhone: "رقم الجوال غير صالح",
    userNotFound: "لم يتم العثور على مستخدم لهذا الرقم",
    loginError: "حدث خطأ أثناء تسجيل الدخول، حاول مرة أخرى",
    loginWelcome: "مرحبًا بك في تطبيقك 👋",
  },
  fr: {
    phonePlaceholder: "Numéro de téléphone",
    passwordPlaceholder: "Mot de passe",
    forgotPassword: "Mot de passe oublié?",
    login: "Connexion",
    guestLogin: "Connexion en tant qu'invité",
    errorFields: "Veuillez remplir tous les champs obligatoires.",
    invalidPhone: "Numéro de téléphone invalide.",
    userNotFound: "Utilisateur introuvable pour ce numéro.",
    guestModeHelp:
      "Le mode invité vous permet de naviguer sans créer de compte.\nVos données ne seront pas sauvegardées entre les sessions.",

    loginError: "Une erreur s'est produite lors de la connexion. Réessayez.",
    loginWelcome: "Bienvenue dans votre application 👋",
  },
};

export const translationSignUp = {
  en: {
    namePlaceholder: "Name",
    emailPlaceholder: "Email",
    phonePlaceholder: "Phone Number",
    passwordPlaceholder: "Password",
    confirmPasswordPlaceholder: "Confirm Password",
    agreeText: "I agree to the terms and",
    policiesText: "policies",
    signUp: "Sign Up",
    fieldError: "Please fill in all fields.",
    passwordMismatch: "Passwords do not match.",
    invalidEmail: "Invalid email format.",
    phoneExists: "Phone number is already registered. Please use another.",
    emailExists: "Email is already registered. Please use another.",
    signupError: "An error occurred during registration. Please try again.",
    signupWelcome: "Welcome to your app 👋",
  },
  ar: {
    namePlaceholder: "الاسم",
    emailPlaceholder: "البريد الإلكتروني",
    phonePlaceholder: "رقم الجوال",
    passwordPlaceholder: "كلمة المرور",
    confirmPasswordPlaceholder: "تأكيد كلمة المرور",
    agreeText: "أوافق على الشروط و",
    policiesText: "السياسات",
    signUp: "تسجيل",
    fieldError: "يرجى ملء جميع الحقول.",
    passwordMismatch: "كلمات المرور غير متطابقة.",
    invalidEmail: "تنسيق البريد الإلكتروني غير صحيح.",
    phoneExists: "رقم الهاتف مسجل بالفعل. الرجاء استخدام رقم آخر.",
    emailExists: "البريد الإلكتروني مسجل بالفعل. الرجاء استخدام بريد آخر.",
    signupError: "حدث خطأ أثناء تسجيل الحساب. حاول مرة أخرى.",
    signupWelcome: "مرحبًا بك في تطبيقك 👋",
  },
  fr: {
    namePlaceholder: "Nom",
    emailPlaceholder: "E-mail",
    phonePlaceholder: "Numéro de téléphone",
    passwordPlaceholder: "Mot de passe",
    confirmPasswordPlaceholder: "Confirmez le mot de passe",
    agreeText: "J'accepte les termes et",
    policiesText: "politiques",
    signUp: "S'inscrire",
    fieldError: "Veuillez remplir tous les champs.",
    passwordMismatch: "Les mots de passe ne correspondent pas.",
    invalidEmail: "Format de l'email invalide.",
    phoneExists:
      "Numéro de téléphone déjà enregistré. Veuillez en utiliser un autre.",
    emailExists: "E-mail déjà enregistré. Veuillez en utiliser un autre.",
    signupError: "Une erreur s'est produite lors de l'inscription. Réessayez.",
    signupWelcome: "Bienvenue dans votre application 👋",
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
  },
};
