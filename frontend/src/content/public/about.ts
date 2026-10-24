import { ROUTES } from "../../constants/editorial";
import type { Localized } from "../../i18n/localized";

// Contenu : cahier de contenu, page « Qui sommes-nous ? ». À faire valider par SaoCheck et WenakLabs.

export type AboutContent = {
  title: string;
  taglines: [string, string];
  purposeTitle: string;
  purposeText: string;
  purposeCta: string;
  identityEyebrow: string;
  identityTitle: string;
  /** Impartialité, transparence, indépendance, responsabilité (même ordre que les icônes de la page). */
  values: [string, string, string, string];
  visionTitle: string;
  visionText: string;
  missionTitle: string;
  missions: string[];
  scopeEyebrow: string;
  scopeTitle: string;
  scopeIntro: string;
  criteria: string[];
  themesTitle: string;
  themesText: string;
  allLabel: string;
  allVerifications: string;
  teamTitle: string;
  teamTitleAccent: string;
  teamCta: string;
  howTitle: string;
  how: { title: string; text: string; to: string }[];
};

export const aboutContent: Localized<AboutContent> = {
  fr: {
    title: "Qui sommes-nous ?",
    taglines: ["Vérifier l'information.", "Comprendre la désinformation."],
    purposeTitle: "Notre raison d'être",
    purposeText:
      "SaoCheck est une initiative de WenakLabs dédiée à la vérification des faits, à la lutte contre la désinformation et à la promotion de l'éducation aux médias et à l'information au Tchad. Face aux contenus qui circulent rapidement sur les réseaux sociaux et les messageries, nous offrons au public des informations documentées, accessibles et vérifiables.",
    purposeCta: "Découvrir notre méthodologie",
    identityEyebrow: "À propos",
    identityTitle: "Notre identité, notre vision et nos valeurs",
    values: ["Impartialité", "Transparence", "Indépendance", "Responsabilité"],
    visionTitle: "Vision",
    visionText:
      "Contribuer à un environnement informationnel tchadien dans lequel les citoyens disposent des outils nécessaires pour s'informer, vérifier et comprendre avant de partager, et devenir une référence nationale du fact-checking et de l'éducation aux médias et à l'information.",
    missionTitle: "Mission",
    missions: [
      "Vérifier les faits qui circulent dans l'espace public tchadien ;",
      "Lutter contre la désinformation en expliquant comment nous parvenons à nos conclusions ;",
      "Renforcer l'éducation aux médias et à l'information.",
    ],
    scopeEyebrow: "Notre périmètre",
    scopeTitle: "Ce que nous vérifions",
    scopeIntro: "Nous nous intéressons principalement aux affirmations qui :",
    criteria: [
      "présentent une information comme un fait vérifiable ;",
      "sont largement diffusées ou susceptibles d'avoir un impact important sur le public ;",
      "concernent un sujet d'intérêt public ;",
      "peuvent être vérifiées à partir de sources et d'éléments de preuve disponibles.",
    ],
    themesTitle: "Onze thématiques",
    themesText: "Choisissez une thématique pour consulter les vérifications correspondantes.",
    allLabel: "Tout",
    allVerifications: "Toutes les vérifications",
    teamTitle: "Notre équipe",
    teamTitleAccent: "éditoriale",
    teamCta: "Voir l'équipe éditoriale",
    howTitle: "Comment nous travaillons",
    how: [
      { title: "Notre méthodologie", text: "Les étapes de chaque vérification.", to: ROUTES.methodologie },
      { title: "Nos verdicts", text: "Le sens des huit verdicts.", to: ROUTES.verdicts },
      { title: "Nos sources", text: "Comment nous citons nos sources.", to: ROUTES.sources },
      { title: "Nos principes", text: "Impartialité et indépendance.", to: ROUTES.principes },
      { title: "Politique de correction", text: "Comment nous corrigeons nos erreurs.", to: ROUTES.politiqueCorrection },
    ],
  },
  en: {
    title: "Who we are",
    taglines: ["Checking the facts.", "Understanding disinformation."],
    purposeTitle: "Why we exist",
    purposeText:
      "SaoCheck is an initiative of WenakLabs dedicated to fact-checking, countering disinformation and promoting media and information literacy in Chad. With content spreading fast on social media and messaging apps, we offer the public documented, accessible and verifiable information.",
    purposeCta: "Discover our methodology",
    identityEyebrow: "About",
    identityTitle: "Our identity, our vision and our values",
    values: ["Impartiality", "Transparency", "Independence", "Accountability"],
    visionTitle: "Vision",
    visionText:
      "To help build an information environment in Chad where citizens have the tools they need to inform themselves, check and understand before sharing, and to become the national reference for fact-checking and media and information literacy.",
    missionTitle: "Mission",
    missions: [
      "Check the facts circulating in Chad's public sphere;",
      "Counter disinformation by explaining how we reach our conclusions;",
      "Strengthen media and information literacy.",
    ],
    scopeEyebrow: "Our scope",
    scopeTitle: "What we check",
    scopeIntro: "We focus mainly on claims that:",
    criteria: [
      "present information as a verifiable fact;",
      "are widely shared or likely to have a significant impact on the public;",
      "concern a matter of public interest;",
      "can be checked against available sources and evidence.",
    ],
    themesTitle: "Eleven topics",
    themesText: "Choose a topic to see the related fact-checks.",
    allLabel: "All",
    allVerifications: "All fact-checks",
    teamTitle: "Our editorial",
    teamTitleAccent: "team",
    teamCta: "Meet the editorial team",
    howTitle: "How we work",
    how: [
      { title: "Our methodology", text: "The steps behind every fact-check.", to: ROUTES.methodologie },
      { title: "Our verdicts", text: "What the eight verdicts mean.", to: ROUTES.verdicts },
      { title: "Our sources", text: "How we cite our sources.", to: ROUTES.sources },
      { title: "Our principles", text: "Impartiality and independence.", to: ROUTES.principes },
      { title: "Corrections policy", text: "How we correct our mistakes.", to: ROUTES.politiqueCorrection },
    ],
  },
  ar: {
    title: "من نحن؟",
    taglines: ["التحقق من المعلومة.", "فهم التضليل."],
    purposeTitle: "سبب وجودنا",
    purposeText:
      "SaoCheck مبادرة من WenakLabs مكرّسة للتحقق من الأخبار، ومكافحة التضليل، وتعزيز التربية على وسائل الإعلام والمعلومات في تشاد. وفي مواجهة المحتويات التي تنتشر بسرعة على شبكات التواصل الاجتماعي وتطبيقات المراسلة، نقدّم للجمهور معلومات موثّقة وسهلة الوصول وقابلة للتحقق.",
    purposeCta: "اكتشف منهجيتنا",
    identityEyebrow: "من نحن",
    identityTitle: "هويتنا ورؤيتنا وقيمنا",
    values: ["الحياد", "الشفافية", "الاستقلالية", "المسؤولية"],
    visionTitle: "الرؤية",
    visionText:
      "الإسهام في بيئة معلوماتية تشادية يمتلك فيها المواطنون الأدوات اللازمة ليستعلموا ويتحققوا ويفهموا قبل أن يشاركوا، وأن نصبح مرجعًا وطنيًا في التحقق من الأخبار والتربية على وسائل الإعلام والمعلومات.",
    missionTitle: "الرسالة",
    missions: [
      "التحقق من الوقائع المتداولة في الفضاء العام التشادي؛",
      "مكافحة التضليل بشرح الطريقة التي نصل بها إلى استنتاجاتنا؛",
      "تعزيز التربية على وسائل الإعلام والمعلومات.",
    ],
    scopeEyebrow: "نطاق عملنا",
    scopeTitle: "ما الذي نتحقق منه",
    scopeIntro: "نهتم أساسًا بالادعاءات التي:",
    criteria: [
      "تقدّم معلومة بوصفها واقعة قابلة للتحقق؛",
      "تنتشر على نطاق واسع أو يُحتمل أن يكون لها أثر كبير على الجمهور؛",
      "تتعلق بموضوع ذي مصلحة عامة؛",
      "يمكن التحقق منها انطلاقًا من مصادر وأدلة متاحة.",
    ],
    themesTitle: "أحد عشر موضوعًا",
    themesText: "اختر موضوعًا للاطلاع على التحققات المتعلقة به.",
    allLabel: "الكل",
    allVerifications: "جميع التحققات",
    teamTitle: "فريقنا",
    teamTitleAccent: "التحريري",
    teamCta: "تعرّف على فريق التحرير",
    howTitle: "كيف نعمل",
    how: [
      { title: "منهجيتنا", text: "مراحل كل تحقق.", to: ROUTES.methodologie },
      { title: "أحكامنا", text: "معنى الأحكام الثمانية.", to: ROUTES.verdicts },
      { title: "مصادرنا", text: "كيف نستشهد بمصادرنا.", to: ROUTES.sources },
      { title: "مبادئنا", text: "الحياد والاستقلالية.", to: ROUTES.principes },
      { title: "سياسة التصحيح", text: "كيف نصحّح أخطاءنا.", to: ROUTES.politiqueCorrection },
    ],
  },
};
