import type { Localized } from "../i18n/localized";

/*
 * Textes des pages de compte : connexion, inscription, mot de passe oublié,
 * choix du mot de passe (invitation ou réinitialisation) et pages d'état (403, 404…).
 */

type AuthText = {
  shell: { backToSite: string; logoLabel: string; privacy: string; legal: string };
  common: {
    email: string;
    emailPlaceholder: string;
    password: string;
    show: string;
    hide: string;
    network: string;
    backToLogin: string;
  };
  login: {
    panelTitle: string;
    panelText: string;
    switchLabel: string;
    title: string;
    intro: string;
    remember: string;
    forgot: string;
    submit: string;
    submitting: string;
    noAccount: string;
    createAccount: string;
    errWrong: string;
    errEmail: string;
    errGeneric: string;
  };
  signup: {
    panelTitle: string;
    panelText: string;
    switchLabel: string;
    title: string;
    intro: string;
    fullName: string;
    fullNamePlaceholder: string;
    passwordPlaceholder: string;
    acceptBefore: string;
    acceptLink: string;
    acceptAfter: string;
    submit: string;
    submitting: string;
    hasAccount: string;
    login: string;
    doneTitle: string;
    doneText: string;
    goLogin: string;
    errExists: string;
    errInvalid: string;
    errGeneric: string;
  };
  forgot: {
    panelTitle: string;
    panelText: string;
    title: string;
    intro: string;
    submit: string;
    submitting: string;
    doneTitle: string;
    doneText: string;
    errEmail: string;
    errGeneric: string;
  };
  reset: {
    panelTitle: string;
    panelText: string;
    inviteTitle: string;
    inviteIntro: string;
    resetTitle: string;
    resetIntro: string;
    newPassword: string;
    confirm: string;
    passwordPlaceholder: string;
    confirmPlaceholder: string;
    submit: string;
    submitting: string;
    doneTitle: string;
    doneText: string;
    missingTitle: string;
    missingText: string;
    askNew: string;
    errMatch: string;
    errLength: string;
    errInvalid: string;
    errDisabled: string;
    errGeneric: string;
  };
  status: Record<"403" | "404" | "500" | "maintenance", { title: string; text: string }> & {
    home: string;
    dashboard: string;
  };
};

export const authContent: Localized<AuthText> = {
  fr: {
    shell: {
      backToSite: "← Retour au site",
      logoLabel: "SaoCheck, retour au site",
      privacy: "Politique de confidentialité",
      legal: "Mentions légales",
    },
    common: {
      email: "Adresse e-mail",
      emailPlaceholder: "vous@organisation.com",
      password: "Mot de passe",
      show: "Afficher",
      hide: "Masquer",
      network: "Le serveur est injoignable. Vérifiez votre connexion et réessayez.",
      backToLogin: "Retour à la connexion",
    },
    login: {
      panelTitle: "Bon retour !",
      panelText: "Pour accéder à votre espace SaoCheck, connectez-vous avec vos identifiants.",
      switchLabel: "Créer un compte",
      title: "Connexion",
      intro: "Connectez-vous à votre compte pour continuer.",
      remember: "Se souvenir de moi",
      forgot: "Mot de passe oublié ?",
      submit: "Se connecter",
      submitting: "Connexion…",
      noAccount: "Pas encore de compte ?",
      createAccount: "Créer un compte",
      errWrong: "Adresse e-mail ou mot de passe incorrect.",
      errEmail: "Vérifiez l'adresse e-mail saisie.",
      errGeneric: "La connexion a échoué. Réessayez dans un instant.",
    },
    signup: {
      panelTitle: "Bienvenue !",
      panelText: "Créez votre compte pour rejoindre l'espace SaoCheck.",
      switchLabel: "Se connecter",
      title: "Créer un compte",
      intro: "Votre compte sera activé par un administrateur, qui vous attribuera votre rôle.",
      fullName: "Nom complet",
      fullNamePlaceholder: "Prénom Nom",
      passwordPlaceholder: "8 caractères minimum",
      acceptBefore: "J'accepte la ",
      acceptLink: "politique de confidentialité",
      acceptAfter: ".",
      submit: "Créer mon compte",
      submitting: "Envoi…",
      hasAccount: "Déjà un compte ?",
      login: "Se connecter",
      doneTitle: "Demande envoyée",
      doneText:
        "Votre compte a bien été créé. Un administrateur doit le valider et vous attribuer votre rôle avant votre première connexion.",
      goLogin: "Aller à la connexion",
      errExists: "Un compte existe déjà avec cette adresse e-mail.",
      errInvalid:
        "Vérifiez les informations saisies : nom (2 caractères minimum), e-mail valide et mot de passe de 8 caractères minimum.",
      errGeneric: "La création du compte a échoué. Réessayez dans un instant.",
    },
    forgot: {
      panelTitle: "Mot de passe oublié ?",
      panelText: "Indiquez votre adresse e-mail : nous vous envoyons un lien pour en choisir un nouveau.",
      title: "Réinitialiser",
      intro: "Saisissez l'adresse e-mail de votre compte SaoCheck.",
      submit: "Envoyer le lien",
      submitting: "Envoi…",
      doneTitle: "Vérifiez votre messagerie",
      doneText:
        "Si un compte actif correspond à cette adresse, un lien pour choisir un nouveau mot de passe vient d'y être envoyé. Pensez à regarder dans les courriers indésirables.",
      errEmail: "Vérifiez l'adresse e-mail saisie.",
      errGeneric: "L'envoi a échoué. Réessayez dans un instant.",
    },
    reset: {
      panelTitle: "Votre mot de passe",
      panelText: "Choisissez un mot de passe que vous êtes seul(e) à connaître.",
      inviteTitle: "Bienvenue dans l'équipe",
      inviteIntro: "Choisissez votre mot de passe pour activer votre compte SaoCheck.",
      resetTitle: "Nouveau mot de passe",
      resetIntro: "Choisissez votre nouveau mot de passe.",
      newPassword: "Mot de passe",
      confirm: "Confirmer le mot de passe",
      passwordPlaceholder: "8 caractères minimum",
      confirmPlaceholder: "Saisissez-le une seconde fois",
      submit: "Enregistrer le mot de passe",
      submitting: "Enregistrement…",
      doneTitle: "Mot de passe enregistré",
      doneText: "Vous pouvez maintenant vous connecter avec votre adresse e-mail et ce mot de passe.",
      missingTitle: "Lien incomplet",
      missingText: "Ce lien ne contient pas de code valable. Ouvrez le lien reçu par e-mail en entier, ou demandez-en un nouveau.",
      askNew: "Demander un nouveau lien",
      errMatch: "Les deux mots de passe ne sont pas identiques.",
      errLength: "Le mot de passe doit contenir au moins 8 caractères.",
      errInvalid: "Ce lien n'est plus valable (déjà utilisé ou expiré). Demandez-en un nouveau.",
      errDisabled: "Ce compte est désactivé. Contactez un administrateur.",
      errGeneric: "L'enregistrement a échoué. Réessayez dans un instant.",
    },
    status: {
      "403": { title: "Accès réservé", text: "Votre rôle ne donne pas accès à cette page. Demandez à un administrateur si vous en avez besoin." },
      "404": { title: "Page introuvable", text: "Cette page n'existe pas ou a été déplacée." },
      "500": { title: "Erreur du serveur", text: "Un problème est survenu de notre côté. Réessayez dans un instant." },
      maintenance: { title: "Maintenance en cours", text: "SaoCheck est en cours de mise à jour. Revenez dans quelques minutes." },
      home: "Retour au site",
      dashboard: "Tableau de bord",
    },
  },
  en: {
    shell: {
      backToSite: "← Back to the site",
      logoLabel: "SaoCheck, back to the site",
      privacy: "Privacy policy",
      legal: "Legal notice",
    },
    common: {
      email: "Email address",
      emailPlaceholder: "you@organisation.com",
      password: "Password",
      show: "Show",
      hide: "Hide",
      network: "The server cannot be reached. Check your connection and try again.",
      backToLogin: "Back to sign in",
    },
    login: {
      panelTitle: "Welcome back!",
      panelText: "Sign in with your credentials to access your SaoCheck workspace.",
      switchLabel: "Create an account",
      title: "Sign in",
      intro: "Sign in to your account to continue.",
      remember: "Remember me",
      forgot: "Forgot your password?",
      submit: "Sign in",
      submitting: "Signing in…",
      noAccount: "No account yet?",
      createAccount: "Create an account",
      errWrong: "Incorrect email address or password.",
      errEmail: "Check the email address you entered.",
      errGeneric: "Sign-in failed. Try again in a moment.",
    },
    signup: {
      panelTitle: "Welcome!",
      panelText: "Create your account to join the SaoCheck workspace.",
      switchLabel: "Sign in",
      title: "Create an account",
      intro: "An administrator will activate your account and assign your role.",
      fullName: "Full name",
      fullNamePlaceholder: "First and last name",
      passwordPlaceholder: "At least 8 characters",
      acceptBefore: "I accept the ",
      acceptLink: "privacy policy",
      acceptAfter: ".",
      submit: "Create my account",
      submitting: "Sending…",
      hasAccount: "Already have an account?",
      login: "Sign in",
      doneTitle: "Request sent",
      doneText: "Your account has been created. An administrator must approve it and assign your role before you can sign in.",
      goLogin: "Go to sign in",
      errExists: "An account already exists with this email address.",
      errInvalid: "Check your details: name (at least 2 characters), valid email and password of at least 8 characters.",
      errGeneric: "Account creation failed. Try again in a moment.",
    },
    forgot: {
      panelTitle: "Forgot your password?",
      panelText: "Enter your email address and we will send you a link to choose a new one.",
      title: "Reset",
      intro: "Enter the email address of your SaoCheck account.",
      submit: "Send the link",
      submitting: "Sending…",
      doneTitle: "Check your inbox",
      doneText:
        "If an active account matches this address, a link to choose a new password has just been sent to it. Remember to check your spam folder.",
      errEmail: "Check the email address you entered.",
      errGeneric: "Sending failed. Try again in a moment.",
    },
    reset: {
      panelTitle: "Your password",
      panelText: "Choose a password that only you know.",
      inviteTitle: "Welcome to the team",
      inviteIntro: "Choose your password to activate your SaoCheck account.",
      resetTitle: "New password",
      resetIntro: "Choose your new password.",
      newPassword: "Password",
      confirm: "Confirm password",
      passwordPlaceholder: "At least 8 characters",
      confirmPlaceholder: "Type it a second time",
      submit: "Save password",
      submitting: "Saving…",
      doneTitle: "Password saved",
      doneText: "You can now sign in with your email address and this password.",
      missingTitle: "Incomplete link",
      missingText: "This link does not contain a valid code. Open the full link you received by email, or request a new one.",
      askNew: "Request a new link",
      errMatch: "The two passwords do not match.",
      errLength: "The password must be at least 8 characters long.",
      errInvalid: "This link is no longer valid (already used or expired). Request a new one.",
      errDisabled: "This account is disabled. Contact an administrator.",
      errGeneric: "Saving failed. Try again in a moment.",
    },
    status: {
      "403": { title: "Restricted access", text: "Your role does not give access to this page. Ask an administrator if you need it." },
      "404": { title: "Page not found", text: "This page does not exist or has been moved." },
      "500": { title: "Server error", text: "Something went wrong on our side. Try again in a moment." },
      maintenance: { title: "Maintenance in progress", text: "SaoCheck is being updated. Come back in a few minutes." },
      home: "Back to the site",
      dashboard: "Dashboard",
    },
  },
  ar: {
    shell: {
      backToSite: "← العودة إلى الموقع",
      logoLabel: "ساوتشيك، العودة إلى الموقع",
      privacy: "سياسة الخصوصية",
      legal: "الإشعار القانوني",
    },
    common: {
      email: "البريد الإلكتروني",
      emailPlaceholder: "you@organisation.com",
      password: "كلمة المرور",
      show: "إظهار",
      hide: "إخفاء",
      network: "تعذّر الوصول إلى الخادم. تحقق من اتصالك وحاول مرة أخرى.",
      backToLogin: "العودة إلى تسجيل الدخول",
    },
    login: {
      panelTitle: "مرحبًا بعودتك!",
      panelText: "سجّل الدخول ببياناتك للوصول إلى مساحة ساوتشيك.",
      switchLabel: "إنشاء حساب",
      title: "تسجيل الدخول",
      intro: "سجّل الدخول إلى حسابك للمتابعة.",
      remember: "تذكرني",
      forgot: "نسيت كلمة المرور؟",
      submit: "تسجيل الدخول",
      submitting: "جارٍ تسجيل الدخول…",
      noAccount: "ليس لديك حساب بعد؟",
      createAccount: "إنشاء حساب",
      errWrong: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
      errEmail: "تحقق من البريد الإلكتروني المدخل.",
      errGeneric: "فشل تسجيل الدخول. حاول مجددًا بعد لحظات.",
    },
    signup: {
      panelTitle: "مرحبًا!",
      panelText: "أنشئ حسابك للانضمام إلى مساحة ساوتشيك.",
      switchLabel: "تسجيل الدخول",
      title: "إنشاء حساب",
      intro: "سيُفعّل أحد المسؤولين حسابك ويحدد دورك.",
      fullName: "الاسم الكامل",
      fullNamePlaceholder: "الاسم واللقب",
      passwordPlaceholder: "8 أحرف على الأقل",
      acceptBefore: "أوافق على ",
      acceptLink: "سياسة الخصوصية",
      acceptAfter: ".",
      submit: "إنشاء حسابي",
      submitting: "جارٍ الإرسال…",
      hasAccount: "لديك حساب بالفعل؟",
      login: "تسجيل الدخول",
      doneTitle: "تم إرسال الطلب",
      doneText: "تم إنشاء حسابك. يجب أن يعتمده أحد المسؤولين ويحدد دورك قبل أول تسجيل دخول.",
      goLogin: "الانتقال إلى تسجيل الدخول",
      errExists: "يوجد حساب بهذا البريد الإلكتروني بالفعل.",
      errInvalid: "تحقق من المعلومات: اسم من حرفين على الأقل، وبريد إلكتروني صالح، وكلمة مرور من 8 أحرف على الأقل.",
      errGeneric: "فشل إنشاء الحساب. حاول مجددًا بعد لحظات.",
    },
    forgot: {
      panelTitle: "نسيت كلمة المرور؟",
      panelText: "أدخل بريدك الإلكتروني وسنرسل إليك رابطًا لاختيار كلمة مرور جديدة.",
      title: "إعادة التعيين",
      intro: "أدخل البريد الإلكتروني لحسابك في ساوتشيك.",
      submit: "إرسال الرابط",
      submitting: "جارٍ الإرسال…",
      doneTitle: "تحقق من بريدك",
      doneText:
        "إذا كان هناك حساب نشط بهذا العنوان، فقد أُرسل إليه للتو رابط لاختيار كلمة مرور جديدة. لا تنسَ التحقق من مجلد الرسائل غير المرغوب فيها.",
      errEmail: "تحقق من البريد الإلكتروني المدخل.",
      errGeneric: "فشل الإرسال. حاول مجددًا بعد لحظات.",
    },
    reset: {
      panelTitle: "كلمة المرور",
      panelText: "اختر كلمة مرور لا يعرفها أحد غيرك.",
      inviteTitle: "مرحبًا بك في الفريق",
      inviteIntro: "اختر كلمة المرور لتفعيل حسابك في ساوتشيك.",
      resetTitle: "كلمة مرور جديدة",
      resetIntro: "اختر كلمة المرور الجديدة.",
      newPassword: "كلمة المرور",
      confirm: "تأكيد كلمة المرور",
      passwordPlaceholder: "8 أحرف على الأقل",
      confirmPlaceholder: "أدخلها مرة ثانية",
      submit: "حفظ كلمة المرور",
      submitting: "جارٍ الحفظ…",
      doneTitle: "تم حفظ كلمة المرور",
      doneText: "يمكنك الآن تسجيل الدخول ببريدك الإلكتروني وكلمة المرور هذه.",
      missingTitle: "رابط غير مكتمل",
      missingText: "لا يحتوي هذا الرابط على رمز صالح. افتح الرابط الذي وصلك بالبريد كاملًا، أو اطلب رابطًا جديدًا.",
      askNew: "طلب رابط جديد",
      errMatch: "كلمتا المرور غير متطابقتين.",
      errLength: "يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.",
      errInvalid: "لم يعد هذا الرابط صالحًا (استُخدم أو انتهت صلاحيته). اطلب رابطًا جديدًا.",
      errDisabled: "هذا الحساب معطّل. تواصل مع أحد المسؤولين.",
      errGeneric: "فشل الحفظ. حاول مجددًا بعد لحظات.",
    },
    status: {
      "403": { title: "وصول مقيّد", text: "دورك لا يتيح الوصول إلى هذه الصفحة. اطلب ذلك من أحد المسؤولين إذا احتجت إليها." },
      "404": { title: "الصفحة غير موجودة", text: "هذه الصفحة غير موجودة أو تم نقلها." },
      "500": { title: "خطأ في الخادم", text: "حدثت مشكلة من جهتنا. حاول مجددًا بعد لحظات." },
      maintenance: { title: "صيانة جارية", text: "يجري تحديث ساوتشيك. عد بعد بضع دقائق." },
      home: "العودة إلى الموقع",
      dashboard: "لوحة التحكم",
    },
  },
};
