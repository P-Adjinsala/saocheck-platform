import type { Localized } from "../../i18n/localized";

// Page « Contact ». Les catégories suivent le cahier (section 43) : le formulaire oriente vers la bonne équipe.

export const CONTACT_CATEGORIES = ["editorial", "institutionnel", "partenariat", "formation", "signalement", "correction"] as const;
export type ContactCategory = (typeof CONTACT_CATEGORIES)[number];

export type ContactContent = {
  title: string;
  heading: string;
  socialLabel: (network: string) => string;
  checkTitle: string;
  checkLink: string;
  formTitle: string;
  formIntro: string;
  success: string;
  error: string;
  name: string;
  namePlaceholder: string;
  email: string;
  emailPlaceholder: string;
  category: string;
  categories: Record<ContactCategory, string>;
  submitHintBefore: string;
  submitHintLink: string;
  submitHintAfter: string;
  correctionHintBefore: string;
  correctionHintLink: string;
  correctionHintAfter: string;
  subject: string;
  subjectPlaceholder: string;
  message: string;
  messagePlaceholder: string;
  privacyNote: string;
  send: string;
  footerNote: string;
  footerLink: string;
};

export const contactContent: Localized<ContactContent> = {
  fr: {
    title: "Contact",
    heading: "Nous contacter",
    socialLabel: (network) => `SaoCheck sur ${network}`,
    checkTitle: "Une information à vérifier ?",
    checkLink: "Soumettre une information",
    formTitle: "Écrivez-nous",
    formIntro: "N'hésitez pas à nous écrire via le formulaire ci-dessous, en choisissant le motif de votre demande.",
    success: "Merci pour votre message. L'équipe de SaoCheck l'examinera.",
    error: "L'envoi du message a échoué. Vérifiez votre connexion et réessayez.",
    name: "Nom complet",
    namePlaceholder: "Votre nom",
    email: "Adresse e-mail",
    emailPlaceholder: "Votre adresse e-mail",
    category: "Motif de votre demande",
    categories: {
      editorial: "Contact éditorial",
      institutionnel: "Contact institutionnel",
      partenariat: "Partenariat",
      formation: "Formation",
      signalement: "Signaler une information douteuse",
      correction: "Signaler une erreur dans une vérification",
    },
    submitHintBefore: "Pour transmettre une publication à vérifier, utilisez plutôt le ",
    submitHintLink: "formulaire de soumission",
    submitHintAfter: ".",
    correctionHintBefore: "Pour signaler une erreur dans un article, utilisez plutôt la page ",
    correctionHintLink: "Signaler une erreur",
    correctionHintAfter: ".",
    subject: "Sujet",
    subjectPlaceholder: "Sujet de votre message",
    message: "Message",
    messagePlaceholder: "Écrivez votre message ici...",
    privacyNote: "Vos informations servent uniquement à traiter votre demande.",
    send: "Envoyer",
    footerNote: "SaoCheck est une initiative de WenakLabs.",
    footerLink: "En savoir plus",
  },
  en: {
    title: "Contact",
    heading: "Contact us",
    socialLabel: (network) => `SaoCheck on ${network}`,
    checkTitle: "Something to check?",
    checkLink: "Submit a claim",
    formTitle: "Write to us",
    formIntro: "Feel free to write to us using the form below, choosing the reason for your request.",
    success: "Thank you for your message. The SaoCheck team will review it.",
    error: "Your message could not be sent. Check your connection and try again.",
    name: "Full name",
    namePlaceholder: "Your name",
    email: "Email address",
    emailPlaceholder: "Your email address",
    category: "Reason for your request",
    categories: {
      editorial: "Editorial enquiry",
      institutionnel: "Institutional enquiry",
      partenariat: "Partnership",
      formation: "Training",
      signalement: "Report doubtful information",
      correction: "Report an error in a fact-check",
    },
    submitHintBefore: "To send us a post to check, please use the ",
    submitHintLink: "submission form",
    submitHintAfter: " instead.",
    correctionHintBefore: "To report an error in an article, please use the ",
    correctionHintLink: "Report an error",
    correctionHintAfter: " page instead.",
    subject: "Subject",
    subjectPlaceholder: "Subject of your message",
    message: "Message",
    messagePlaceholder: "Write your message here...",
    privacyNote: "Your information is used only to handle your request.",
    send: "Send",
    footerNote: "SaoCheck is an initiative of WenakLabs.",
    footerLink: "Find out more",
  },
  ar: {
    title: "اتصل بنا",
    heading: "تواصل معنا",
    socialLabel: (network) => `SaoCheck على ${network}`,
    checkTitle: "هل لديك معلومة للتحقق منها؟",
    checkLink: "أرسل معلومة",
    formTitle: "راسلنا",
    formIntro: "لا تتردّد في مراسلتنا عبر النموذج أدناه، مع اختيار سبب طلبك.",
    success: "شكرًا على رسالتك. سيطّلع عليها فريق SaoCheck.",
    error: "تعذّر إرسال الرسالة. تحقّق من اتصالك وأعد المحاولة.",
    name: "الاسم الكامل",
    namePlaceholder: "اسمك",
    email: "البريد الإلكتروني",
    emailPlaceholder: "عنوان بريدك الإلكتروني",
    category: "سبب طلبك",
    categories: {
      editorial: "تواصل تحريري",
      institutionnel: "تواصل مؤسسي",
      partenariat: "شراكة",
      formation: "تدريب",
      signalement: "الإبلاغ عن معلومة مشكوك فيها",
      correction: "الإبلاغ عن خطأ في تحقق",
    },
    submitHintBefore: "لإرسال منشور للتحقق منه، استخدم بالأحرى ",
    submitHintLink: "نموذج الإرسال",
    submitHintAfter: ".",
    correctionHintBefore: "للإبلاغ عن خطأ في مقال، استخدم بالأحرى صفحة ",
    correctionHintLink: "الإبلاغ عن خطأ",
    correctionHintAfter: ".",
    subject: "الموضوع",
    subjectPlaceholder: "موضوع رسالتك",
    message: "الرسالة",
    messagePlaceholder: "اكتب رسالتك هنا...",
    privacyNote: "تُستخدم معلوماتك فقط لمعالجة طلبك.",
    send: "إرسال",
    footerNote: "SaoCheck مبادرة من WenakLabs.",
    footerLink: "اعرف المزيد",
  },
};
