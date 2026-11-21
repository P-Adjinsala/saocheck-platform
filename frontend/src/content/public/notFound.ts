import type { Localized } from "../../i18n/localized";

// Page « introuvable » du portail (adresse inconnue ou /404).

export type NotFoundContent = {
  pageTitle: string;
  eyebrow: string;
  title: string;
  text: string;
  requested: string;
  searchLabel: string;
  searchPlaceholder: string;
  search: string;
  home: string;
  back: string;
  dashboard: string;
  suggestionsTitle: string;
  suggestions: { verifications: string; education: string; submit: string; contact: string };
  suggestionsText: { verifications: string; education: string; submit: string; contact: string };
};

export const notFoundContent: Localized<NotFoundContent> = {
  fr: {
    pageTitle: "Page introuvable",
    eyebrow: "Erreur 404",
    title: "Cette page est introuvable",
    text: "L'adresse demandée n'existe pas ou la page a été déplacée. Vérifiez l'adresse, cherchez une vérification ou poursuivez depuis l'une des rubriques ci-dessous.",
    requested: "Adresse demandée",
    searchLabel: "Rechercher une vérification",
    searchPlaceholder: "Mot clé, rumeur, sujet…",
    search: "Rechercher",
    home: "Retour à l'accueil",
    back: "Page précédente",
    dashboard: "Tableau de bord",
    suggestionsTitle: "Vous cherchiez peut-être",
    suggestions: {
      verifications: "Nos vérifications",
      education: "Éducation aux médias",
      submit: "Soumettre une information",
      contact: "Nous contacter",
    },
    suggestionsText: {
      verifications: "Les rumeurs et contenus vérifiés par la rédaction.",
      education: "Des cours pour apprendre à vérifier l'information.",
      submit: "Un contenu douteux ? Envoyez-le-nous.",
      contact: "Une question, un lien qui ne marche pas ?",
    },
  },
  en: {
    pageTitle: "Page not found",
    eyebrow: "Error 404",
    title: "This page cannot be found",
    text: "The address you requested does not exist or the page has moved. Check the address, search for a fact-check or continue from one of the sections below.",
    requested: "Requested address",
    searchLabel: "Search for a fact-check",
    searchPlaceholder: "Keyword, rumour, topic…",
    search: "Search",
    home: "Back to the home page",
    back: "Previous page",
    dashboard: "Dashboard",
    suggestionsTitle: "You may have been looking for",
    suggestions: {
      verifications: "Our fact-checks",
      education: "Media literacy",
      submit: "Submit information",
      contact: "Contact us",
    },
    suggestionsText: {
      verifications: "Rumours and content checked by the newsroom.",
      education: "Courses to learn how to check information.",
      submit: "Doubtful content? Send it to us.",
      contact: "A question, a link that doesn't work?",
    },
  },
  ar: {
    pageTitle: "الصفحة غير موجودة",
    eyebrow: "الخطأ 404",
    title: "تعذّر العثور على هذه الصفحة",
    text: "العنوان المطلوب غير موجود أو نُقلت الصفحة. تحقّق من العنوان، أو ابحث عن تحقق، أو تابع من أحد الأقسام أدناه.",
    requested: "العنوان المطلوب",
    searchLabel: "البحث عن تحقق",
    searchPlaceholder: "كلمة مفتاحية، شائعة، موضوع…",
    search: "بحث",
    home: "العودة إلى الصفحة الرئيسية",
    back: "الصفحة السابقة",
    dashboard: "لوحة التحكم",
    suggestionsTitle: "ربما كنت تبحث عن",
    suggestions: {
      verifications: "تحققاتنا",
      education: "التربية على وسائل الإعلام",
      submit: "إرسال معلومة",
      contact: "اتصل بنا",
    },
    suggestionsText: {
      verifications: "الشائعات والمحتويات التي تحققت منها هيئة التحرير.",
      education: "دورات لتعلّم التحقق من المعلومات.",
      submit: "محتوى مشكوك فيه؟ أرسله إلينا.",
      contact: "سؤال، أو رابط لا يعمل؟",
    },
  },
};
