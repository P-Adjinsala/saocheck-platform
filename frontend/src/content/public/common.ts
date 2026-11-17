import { ROUTES } from "../../constants/editorial";
import { useLocalized, type Localized } from "../../i18n/localized";

/*
 * Libellés communs aux pages du portail public : fil d'Ariane, rubriques,
 * navigation de page, encadrés partagés et éléments de formulaire.
 * La version française fixe la forme ; l'anglais et l'arabe doivent la reproduire à l'identique.
 */

type SectionPageText = { label: string; to: string; text: string };

const fr = {
  breadcrumb: "Fil d'Ariane",
  home: "Accueil",
  homeLink: "SaoCheck, accueil",
  sections: {
    howWeWork: "Comment nous travaillons",
    about: "À propos",
    participate: "Participez",
    legal: "Informations légales",
    contact: "Contact",
  },
  onThisPage: "Sur cette page",
  seeAlso: "Voir aussi",
  pageNavigation: "Navigation de la page",
  exploreAlso: "Explorer aussi",
  sectionPages: (section: string) => `Pages de la rubrique ${section}`,
  discover: "Découvrir",
  initiative: "Initiative",
  portraitOf: (name: string) => `Portrait de ${name}`,
  readingProgress: "Progression de la lecture",
  submitPromo: {
    title: "Un doute sur une information ?",
    text: "Transmettez-la à l'équipe SaoCheck. La soumission ne garantit pas qu'elle fera l'objet d'une vérification.",
    cta: "Soumettre une information",
  },
  workPages: [
    { label: "Notre méthodologie", to: ROUTES.methodologie, text: "Les neuf étapes de chaque vérification." },
    { label: "Nos verdicts", to: ROUTES.verdicts, text: "Les huit verdicts et leur définition." },
    { label: "Nos sources", to: ROUTES.sources, text: "Comment nous choisissons et citons nos sources." },
    { label: "Nos principes", to: ROUTES.principes, text: "Impartialité, transparence et indépendance." },
    { label: "Politique de correction", to: ROUTES.politiqueCorrection, text: "Comment nous corrigeons nos erreurs." },
    { label: "Observatoire et corrections", to: ROUTES.observatoire, text: "La veille en chiffres et l'historique des corrections." },
  ] as SectionPageText[],
  aboutPages: [
    { label: "Qui sommes-nous ?", to: ROUTES.aPropos, text: "Notre raison d'être, notre vision et nos valeurs." },
    { label: "SaoCheck et WenakLabs", to: ROUTES.saocheckWenaklabs, text: "Une initiative portée par WenakLabs." },
    { label: "Équipe éditoriale", to: ROUTES.equipe, text: "Les personnes derrière chaque vérification." },
    { label: "Partenaires", to: ROUTES.partenaires, text: "Institutions et organisations qui collaborent avec nous." },
    { label: "Financement et transparence", to: ROUTES.financement, text: "Notre soutien et la garantie de notre indépendance." },
  ] as SectionPageText[],
  related: {
    work: [
      { label: "Notre méthodologie", to: ROUTES.methodologie },
      { label: "Nos verdicts", to: ROUTES.verdicts },
      { label: "Nos sources", to: ROUTES.sources },
      { label: "Nos principes", to: ROUTES.principes },
      { label: "Politique de correction", to: ROUTES.politiqueCorrection },
    ],
    legal: [
      { label: "Mentions légales", to: ROUTES.mentionsLegales },
      { label: "Politique de confidentialité", to: ROUTES.confidentialite },
      { label: "Contact", to: ROUTES.contact },
    ],
    contact: [
      { label: "Contact", to: ROUTES.contact },
      { label: "Financement et transparence", to: ROUTES.financement },
      { label: "Nos principes", to: ROUTES.principes },
      { label: "Nos activités", to: ROUTES.activites },
    ],
  },
  form: {
    optional: "facultatif",
    sending: "Envoi en cours…",
    honeypot: "Ne pas remplir ce champ",
    privacyPolicy: "Politique de confidentialité",
    networkError: "L'envoi a échoué. Vérifiez votre connexion et réessayez.",
  },
  data: {
    loading: "Chargement…",
    errorTitle: "Impossible d'afficher ces informations",
    errorText: "Le serveur ne répond pas pour le moment. Vérifiez votre connexion et réessayez.",
    retry: "Réessayer",
  },
};

export type PortalCommon = typeof fr;

const en: PortalCommon = {
  breadcrumb: "Breadcrumb",
  home: "Home",
  homeLink: "SaoCheck, home",
  sections: {
    howWeWork: "How we work",
    about: "About",
    participate: "Take part",
    legal: "Legal information",
    contact: "Contact",
  },
  onThisPage: "On this page",
  seeAlso: "See also",
  pageNavigation: "Page navigation",
  exploreAlso: "Explore further",
  sectionPages: (section) => `Pages in the ${section} section`,
  discover: "Discover",
  initiative: "Initiative",
  portraitOf: (name) => `Portrait of ${name}`,
  readingProgress: "Reading progress",
  submitPromo: {
    title: "Unsure about a piece of information?",
    text: "Send it to the SaoCheck team. Submitting it does not guarantee that it will be fact-checked.",
    cta: "Submit a claim",
  },
  workPages: [
    { label: "Our methodology", to: ROUTES.methodologie, text: "The nine steps of every fact-check." },
    { label: "Our verdicts", to: ROUTES.verdicts, text: "The eight verdicts and what they mean." },
    { label: "Our sources", to: ROUTES.sources, text: "How we choose and cite our sources." },
    { label: "Our principles", to: ROUTES.principes, text: "Impartiality, transparency and independence." },
    { label: "Corrections policy", to: ROUTES.politiqueCorrection, text: "How we correct our mistakes." },
    { label: "Observatory and corrections", to: ROUTES.observatoire, text: "Monitoring in figures and the record of corrections." },
  ],
  aboutPages: [
    { label: "Who we are", to: ROUTES.aPropos, text: "Our purpose, our vision and our values." },
    { label: "SaoCheck and WenakLabs", to: ROUTES.saocheckWenaklabs, text: "An initiative run by WenakLabs." },
    { label: "Editorial team", to: ROUTES.equipe, text: "The people behind every fact-check." },
    { label: "Partners", to: ROUTES.partenaires, text: "Institutions and organisations that work with us." },
    { label: "Funding and transparency", to: ROUTES.financement, text: "Our support and how our independence is guaranteed." },
  ],
  related: {
    work: [
      { label: "Our methodology", to: ROUTES.methodologie },
      { label: "Our verdicts", to: ROUTES.verdicts },
      { label: "Our sources", to: ROUTES.sources },
      { label: "Our principles", to: ROUTES.principes },
      { label: "Corrections policy", to: ROUTES.politiqueCorrection },
    ],
    legal: [
      { label: "Legal notice", to: ROUTES.mentionsLegales },
      { label: "Privacy policy", to: ROUTES.confidentialite },
      { label: "Contact", to: ROUTES.contact },
    ],
    contact: [
      { label: "Contact", to: ROUTES.contact },
      { label: "Funding and transparency", to: ROUTES.financement },
      { label: "Our principles", to: ROUTES.principes },
      { label: "Our activities", to: ROUTES.activites },
    ],
  },
  form: {
    optional: "optional",
    sending: "Sending…",
    honeypot: "Do not fill in this field",
    privacyPolicy: "Privacy policy",
    networkError: "Sending failed. Check your connection and try again.",
  },
  data: {
    loading: "Loading…",
    errorTitle: "This information cannot be displayed",
    errorText: "The server is not responding right now. Check your connection and try again.",
    retry: "Try again",
  },
};

const ar: PortalCommon = {
  breadcrumb: "مسار التنقل",
  home: "الرئيسية",
  homeLink: "SaoCheck، الصفحة الرئيسية",
  sections: {
    howWeWork: "كيف نعمل",
    about: "من نحن",
    participate: "شارك معنا",
    legal: "معلومات قانونية",
    contact: "اتصل بنا",
  },
  onThisPage: "في هذه الصفحة",
  seeAlso: "انظر أيضًا",
  pageNavigation: "التنقل في الصفحة",
  exploreAlso: "اكتشف أيضًا",
  sectionPages: (section) => `صفحات قسم ${section}`,
  discover: "اكتشف",
  initiative: "مبادرة",
  portraitOf: (name) => `صورة ${name}`,
  readingProgress: "تقدّم القراءة",
  submitPromo: {
    title: "هل تشكّ في معلومة ما؟",
    text: "أرسلها إلى فريق SaoCheck. ولا يضمن الإرسال أن تخضع المعلومة للتحقق.",
    cta: "أرسل معلومة",
  },
  workPages: [
    { label: "منهجيتنا", to: ROUTES.methodologie, text: "الخطوات التسع لكل تحقق." },
    { label: "أحكامنا", to: ROUTES.verdicts, text: "الأحكام الثمانية وتعريف كل منها." },
    { label: "مصادرنا", to: ROUTES.sources, text: "كيف نختار مصادرنا ونستشهد بها." },
    { label: "مبادئنا", to: ROUTES.principes, text: "الحياد والشفافية والاستقلالية." },
    { label: "سياسة التصحيح", to: ROUTES.politiqueCorrection, text: "كيف نصحّح أخطاءنا." },
    { label: "المرصد والتصحيحات", to: ROUTES.observatoire, text: "الرصد بالأرقام وسجلّ التصحيحات." },
  ],
  aboutPages: [
    { label: "من نحن؟", to: ROUTES.aPropos, text: "سبب وجودنا ورؤيتنا وقيمنا." },
    { label: "SaoCheck وWenakLabs", to: ROUTES.saocheckWenaklabs, text: "مبادرة تحتضنها WenakLabs." },
    { label: "فريق التحرير", to: ROUTES.equipe, text: "الأشخاص الذين يقفون وراء كل تحقق." },
    { label: "الشركاء", to: ROUTES.partenaires, text: "مؤسسات ومنظمات تتعاون معنا." },
    { label: "التمويل والشفافية", to: ROUTES.financement, text: "الدعم الذي نتلقّاه وضمانات استقلاليتنا." },
  ],
  related: {
    work: [
      { label: "منهجيتنا", to: ROUTES.methodologie },
      { label: "أحكامنا", to: ROUTES.verdicts },
      { label: "مصادرنا", to: ROUTES.sources },
      { label: "مبادئنا", to: ROUTES.principes },
      { label: "سياسة التصحيح", to: ROUTES.politiqueCorrection },
    ],
    legal: [
      { label: "الإشعار القانوني", to: ROUTES.mentionsLegales },
      { label: "سياسة الخصوصية", to: ROUTES.confidentialite },
      { label: "اتصل بنا", to: ROUTES.contact },
    ],
    contact: [
      { label: "اتصل بنا", to: ROUTES.contact },
      { label: "التمويل والشفافية", to: ROUTES.financement },
      { label: "مبادئنا", to: ROUTES.principes },
      { label: "أنشطتنا", to: ROUTES.activites },
    ],
  },
  form: {
    optional: "اختياري",
    sending: "جارٍ الإرسال…",
    honeypot: "لا تملأ هذا الحقل",
    privacyPolicy: "سياسة الخصوصية",
    networkError: "تعذّر الإرسال. تحقّق من اتصالك وأعد المحاولة.",
  },
  data: {
    loading: "جارٍ التحميل…",
    errorTitle: "تعذّر عرض هذه المعلومات",
    errorText: "الخادم لا يستجيب حاليًا. تحقّق من اتصالك وأعد المحاولة.",
    retry: "إعادة المحاولة",
  },
};

export const portalCommon: Localized<PortalCommon> = { fr, en, ar };

/** Libellés communs du portail dans la langue choisie. */
export function usePortalCommon(): PortalCommon {
  return useLocalized(portalCommon);
}
