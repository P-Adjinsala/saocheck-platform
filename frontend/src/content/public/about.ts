import { ROUTES } from "../../constants/editorial";
import type { Localized } from "../../i18n/localized";

// Contenu : cahier de contenu, page « Qui sommes-nous ? ». À faire valider par SaoCheck et WenakLabs.

export type AboutContent = {
  title: string;
  taglines: [string, string];
  /** Petit titre au-dessus du grand titre de la section « Raison d'être ». */
  purposeTitle: string;
  purposeHeading: string;
  purposeParagraphs: string[];
  /** Raison d'être, mise en avant sous les paragraphes. */
  purposeHighlight: string;
  purposeCta: string;
  /** Légendes (texte alternatif) des deux photos de formation. */
  photoAlts: [string, string];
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
    purposeHeading:
      "SaoCheck, une initiative visant à renforcer la confiance dans les médias et à assurer une meilleure qualité de l'information publique.",
    purposeParagraphs: [
      "SaoCheck est une plateforme indépendante dédiée à la lutte contre les fausses informations et la désinformation en République du Tchad. Elle se concentre sur la vérification des faits et l'éducation aux médias, afin de promouvoir une information fiable et éclairée.",
      "L'objectif principal de SaoCheck est de fournir aux citoyens tchadiens des outils pour identifier et contrer les fausses informations qui circulent, en s'appuyant sur des recherches rigoureuses et des méthodes de vérification éprouvées.",
    ],
    purposeHighlight:
      "La raison d'être de SaoCheck est de garantir une information de qualité, fiable et vérifiée pour le public tchadien, face à l'ampleur croissante de la désinformation qui menace la cohésion sociale et la démocratie. Au-delà de la correction des erreurs factuelles, nous voulons renforcer l'esprit critique des citoyens, par une éducation aux médias proactive et la promotion d'un journalisme éthique fondé sur des faits vérifiables.",
    purposeCta: "Découvrir notre méthodologie",
    photoAlts: ["Formatrice et participante vérifiant une information sur un téléphone lors d'un atelier SaoCheck", "Participants à un atelier SaoCheck vérifiant un contenu sur un téléphone avec un formateur"],
    identityEyebrow: "À propos",
    identityTitle: "Notre identité, notre vision et nos valeurs",
    values: ["Impartialité", "Transparence", "Indépendance", "Responsabilité"],
    visionTitle: "Vision",
    visionText:
      "Contribuer à un environnement informationnel tchadien dans lequel les citoyens disposent des outils nécessaires pour s'informer, vérifier et comprendre avant de partager, et devenir une référence nationale du fact-checking et de l'éducation aux médias et à l'information.",
    missionTitle: "Mission",
    missions: [
      "Analyser et vérifier la véracité des informations circulant dans les médias et sur les réseaux sociaux pour identifier les fausses nouvelles ;",
      "Sensibiliser le public aux bonnes pratiques de consommation de l'information et aux dangers de la désinformation ;",
      "Créer et diffuser des cours, des outils et des formations pour aider les citoyens à repérer et à éviter les fausses informations ;",
      "Suivre l'évolution des contenus médiatiques pour détecter et prévenir la propagation de fausses nouvelles.",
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
    purposeHeading:
      "SaoCheck, an initiative to strengthen trust in the media and improve the quality of public information.",
    purposeParagraphs: [
      "SaoCheck is an independent platform dedicated to fighting false information and disinformation in the Republic of Chad. It focuses on fact-checking and media literacy, to promote reliable and well-informed information.",
      "SaoCheck's main goal is to give Chadian citizens the tools to identify and counter the false information that circulates, based on rigorous research and proven verification methods.",
    ],
    purposeHighlight:
      "SaoCheck exists to guarantee quality, reliable and verified information for the Chadian public, in the face of growing disinformation that threatens social cohesion and democracy. Beyond correcting factual errors, we want to strengthen citizens' critical thinking through proactive media literacy and the promotion of ethical journalism grounded in verifiable facts.",
    purposeCta: "Discover our methodology",
    photoAlts: ["A trainer and a participant checking information on a phone during a SaoCheck workshop", "Participants in a SaoCheck workshop checking content on a phone with a trainer"],
    identityEyebrow: "About",
    identityTitle: "Our identity, our vision and our values",
    values: ["Impartiality", "Transparency", "Independence", "Accountability"],
    visionTitle: "Vision",
    visionText:
      "To help build an information environment in Chad where citizens have the tools they need to inform themselves, check and understand before sharing, and to become the national reference for fact-checking and media and information literacy.",
    missionTitle: "Mission",
    missions: [
      "Analyse and check the accuracy of information circulating in the media and on social networks to identify false news;",
      "Raise public awareness of good information habits and of the dangers of disinformation;",
      "Create and share courses, tools and training to help citizens spot and avoid false information;",
      "Monitor media content to detect and prevent the spread of false news.",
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
    purposeHeading:
      "SaoCheck، مبادرة لتعزيز الثقة في وسائل الإعلام وضمان جودة أفضل للمعلومة العامة.",
    purposeParagraphs: [
      "SaoCheck منصة مستقلة مكرّسة لمكافحة الأخبار الكاذبة والتضليل في جمهورية تشاد. وتركّز على التحقق من الأخبار والتربية على وسائل الإعلام، من أجل تعزيز معلومة موثوقة ومستنيرة.",
      "الهدف الرئيسي لـSaoCheck هو تزويد المواطنين التشاديين بأدوات تمكّنهم من كشف المعلومات الكاذبة المتداولة والتصدي لها، بالاعتماد على بحث دقيق وأساليب تحقق مجرَّبة.",
    ],
    purposeHighlight:
      "سبب وجود SaoCheck هو ضمان معلومة جيدة وموثوقة ومتحقَّق منها للجمهور التشادي، في مواجهة التضليل المتزايد الذي يهدد التماسك الاجتماعي والديمقراطية. وأبعد من تصحيح الأخطاء الواقعية، نسعى إلى تعزيز الحس النقدي لدى المواطنين عبر تربية إعلامية استباقية والترويج لصحافة أخلاقية قائمة على وقائع قابلة للتحقق.",
    purposeCta: "اكتشف منهجيتنا",
    photoAlts: ["مدرّب ومشاركة يتحققان من معلومة على هاتف خلال ورشة لـSaoCheck", "مشاركون في ورشة لـSaoCheck يتحققون من محتوى على هاتف مع مدرّب"],
    identityEyebrow: "من نحن",
    identityTitle: "هويتنا ورؤيتنا وقيمنا",
    values: ["الحياد", "الشفافية", "الاستقلالية", "المسؤولية"],
    visionTitle: "الرؤية",
    visionText:
      "الإسهام في بيئة معلوماتية تشادية يمتلك فيها المواطنون الأدوات اللازمة ليستعلموا ويتحققوا ويفهموا قبل أن يشاركوا، وأن نصبح مرجعًا وطنيًا في التحقق من الأخبار والتربية على وسائل الإعلام والمعلومات.",
    missionTitle: "الرسالة",
    missions: [
      "تحليل المعلومات المتداولة في وسائل الإعلام وشبكات التواصل الاجتماعي والتحقق من صحتها لكشف الأخبار الكاذبة؛",
      "توعية الجمهور بالممارسات الجيدة في استهلاك المعلومات وبمخاطر التضليل؛",
      "إعداد دورات وأدوات وبرامج تدريبية ونشرها لمساعدة المواطنين على كشف المعلومات الكاذبة وتجنّبها؛",
      "متابعة تطور المحتويات الإعلامية لرصد انتشار الأخبار الكاذبة والوقاية منه.",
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
