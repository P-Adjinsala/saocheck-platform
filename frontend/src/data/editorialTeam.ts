import { useMemo } from "react";
import { useLanguage } from "../context/LanguageContext";
import type { Language } from "../i18n";
import type { Localized } from "../i18n/localized";
import denisPhoto from "../assets/equipe/denis-ngardiguina.jpg";
import jeanBaptistePhoto from "../assets/equipe/jean-baptiste-tolngar.jpg";
import moussaPhoto from "../assets/equipe/moussa-tahir-mahamat.jpg";

// Équipe éditoriale (cahier, sections 31 et 55) : les personnes qui jouent un rôle significatif
// dans la production éditoriale. À renseigner avec les informations validées par chaque personne.

/** Rôles de la chaîne éditoriale (vérification → édition → rédaction en chef). */
export type EditorialRole = "redacteur-en-chef" | "editeur" | "fact-checker";
/** Tous les rôles affichés, y compris ceux qui ne font pas partie de la chaîne de validation. */
export type TeamRole = EditorialRole | "communication";

/** Textes d'une fiche, à fournir dans chaque langue. */
type MemberText = {
  title: string; // fonction affichée, ex. « Rédacteur en chef »
  expertise: string; // domaine d'expertise
  bio: string; // biographie professionnelle (paragraphes séparés par une ligne vide)
  highlights?: string[]; // points clés affichés sous la bio, quand le membre est mis en avant
};

type MemberRecord = {
  id: string; // identifiant stable (ne change pas d'une langue à l'autre)
  name: string;
  role: TeamRole;
  photo?: string; // URL ou import d'image (facultatif)
  text: Localized<MemberText>;
};

export type TeamMember = Omit<MemberRecord, "text"> & MemberText & { order: number };

export const TEAM_ROLE_LABELS: Localized<Record<TeamRole, string>> = {
  fr: {
    "redacteur-en-chef": "Rédaction en chef",
    editeur: "Édition",
    "fact-checker": "Vérification",
    communication: "Communication et formation",
  },
  en: {
    "redacteur-en-chef": "Editor-in-chief",
    editeur: "Editing",
    "fact-checker": "Fact-checking",
    communication: "Communication and training",
  },
  ar: { "redacteur-en-chef": "رئاسة التحرير", editeur: "التحرير", "fact-checker": "التحقق", communication: "التواصل والتدريب" },
};

// Ordre de la chaîne éditoriale.
export const TEAM_ROLE_ORDER: EditorialRole[] = ["redacteur-en-chef", "editeur", "fact-checker"];
// Ordre d'affichage des filtres de la page Équipe.
export const TEAM_FILTER_ORDER: TeamRole[] = ["redacteur-en-chef", "editeur", "fact-checker", "communication"];

// Équipe SaoCheck (textes et photos fournis par l'équipe).
const MEMBERS: MemberRecord[] = [
  {
    id: "denis-ngardiguina",
    name: "Denis Ngardiguina",
    role: "fact-checker",
    photo: denisPhoto,
    text: {
      fr: {
        title: "Responsable de la vérification",
        expertise: "Fact-checking, investigation numérique et OSINT",
        bio: "Responsable de la vérification à SaoCheck, Denis est spécialisé dans la lutte contre la désinformation, le fact-checking et l'investigation numérique. Ingénieur en intelligence artificielle, il s'intéresse aux enjeux liés aux nouvelles technologies, à l'intégrité de l'information et à leurs impacts sur les sociétés. Il travaille également sur le développement du data journalisme et l'utilisation des méthodes OSINT pour vérifier les contenus et analyser les phénomènes informationnels.\n\nEngagé dans le renforcement des capacités, il anime des formations à destination des journalistes, des acteurs de la société civile et des jeunes sur la vérification des faits, la sécurité numérique, les outils d'investigation et les usages de l'intelligence artificielle dans les médias.",
        highlights: [
          "Ingénieur en intelligence artificielle",
          "Fact-checking, investigation numérique et méthodes OSINT",
          "Data journalisme et intégrité de l'information",
          "Formateur : vérification des faits, sécurité numérique et IA dans les médias",
        ],
      },
      en: {
        title: "Head of fact-checking",
        expertise: "Fact-checking, digital investigation and OSINT",
        bio: "As head of fact-checking at SaoCheck, Denis specialises in countering disinformation, fact-checking and digital investigation. An artificial intelligence engineer, he focuses on the challenges of new technologies, information integrity and their impact on societies. He also works on developing data journalism and on using OSINT methods to verify content and analyse information phenomena.\n\nCommitted to capacity building, he runs training for journalists, civil society actors and young people on fact-checking, digital security, investigation tools and the uses of artificial intelligence in the media.",
        highlights: [
          "Artificial intelligence engineer",
          "Fact-checking, digital investigation and OSINT methods",
          "Data journalism and information integrity",
          "Trainer: fact-checking, digital security and AI in the media",
        ],
      },
      ar: {
        title: "مسؤول التحقق",
        expertise: "التحقق من الأخبار والتحقيق الرقمي والمصادر المفتوحة",
        bio: "بصفته مسؤول التحقق في SaoCheck، يتخصص دوني في مكافحة التضليل والتحقق من الأخبار والتحقيق الرقمي. وهو مهندس في الذكاء الاصطناعي، يهتم بالرهانات المرتبطة بالتكنولوجيات الجديدة وبنزاهة المعلومة وبآثارها على المجتمعات. ويعمل أيضًا على تطوير صحافة البيانات واستخدام أساليب الاستخبارات مفتوحة المصدر (OSINT) للتحقق من المحتويات وتحليل الظواهر المعلوماتية.\n\nوانطلاقًا من التزامه بتعزيز القدرات، يقدّم دورات تدريبية للصحفيين وفاعلي المجتمع المدني والشباب حول التحقق من الأخبار والأمن الرقمي وأدوات التحقيق واستخدامات الذكاء الاصطناعي في وسائل الإعلام.",
        highlights: [
          "مهندس في الذكاء الاصطناعي",
          "التحقق من الأخبار والتحقيق الرقمي وأساليب OSINT",
          "صحافة البيانات ونزاهة المعلومة",
          "مدرّب: التحقق من الأخبار والأمن الرقمي والذكاء الاصطناعي في الإعلام",
        ],
      },
    },
  },
  {
    id: "jean-baptiste-tolngar",
    name: "Tolngar Jean Baptiste",
    role: "fact-checker",
    photo: jeanBaptistePhoto,
    text: {
      fr: {
        title: "Fact-checker et formateur",
        expertise: "Fact-checking et éducation aux médias (EMI)",
        bio: "Tolngar Jean Baptiste est diplômé en communication et spécialisé dans le fact-checking. Il s'investit dans la lutte contre la désinformation à travers la vérification des faits, l'analyse critique de l'information et la promotion de pratiques médiatiques responsables.\n\nEngagé dans le renforcement des capacités, il anime également des formations en Éducation aux médias et à l'information (EMI) et en fact-checking, à destination des journalistes, des jeunes et des acteurs de la société civile. À travers ses activités, il contribue au développement de l'esprit critique et à la promotion d'une information fiable et de qualité.",
        highlights: [
          "Diplômé en communication",
          "Fact-checking et analyse critique de l'information",
          "Formateur en Éducation aux médias et à l'information (EMI) et en fact-checking",
          "Promotion de pratiques médiatiques responsables",
        ],
      },
      en: {
        title: "Fact-checker and trainer",
        expertise: "Fact-checking and media and information literacy (MIL)",
        bio: "Tolngar Jean Baptiste holds a degree in communication and specialises in fact-checking. He works to counter disinformation through fact-checking, critical analysis of information and the promotion of responsible media practices.\n\nCommitted to capacity building, he also runs training in media and information literacy (MIL) and fact-checking for journalists, young people and civil society actors. Through this work, he helps develop critical thinking and promote reliable, quality information.",
        highlights: [
          "Degree in communication",
          "Fact-checking and critical analysis of information",
          "Trainer in media and information literacy (MIL) and fact-checking",
          "Promotion of responsible media practices",
        ],
      },
      ar: {
        title: "مدقق معلومات ومدرّب",
        expertise: "التحقق من الأخبار والتربية على وسائل الإعلام والمعلومات",
        bio: "تولنغار جان باتيست حاصل على شهادة في الاتصال ومتخصص في التحقق من الأخبار. ويعمل على مكافحة التضليل من خلال التحقق من الوقائع والتحليل النقدي للمعلومات والترويج لممارسات إعلامية مسؤولة.\n\nوانطلاقًا من التزامه بتعزيز القدرات، يقدّم أيضًا دورات تدريبية في التربية على وسائل الإعلام والمعلومات وفي التحقق من الأخبار، موجّهة إلى الصحفيين والشباب وفاعلي المجتمع المدني. ويسهم من خلال أنشطته في تنمية الحس النقدي وتعزيز معلومة موثوقة وذات جودة.",
        highlights: [
          "حاصل على شهادة في الاتصال",
          "التحقق من الأخبار والتحليل النقدي للمعلومات",
          "مدرّب في التربية على وسائل الإعلام والمعلومات وفي التحقق من الأخبار",
          "الترويج لممارسات إعلامية مسؤولة",
        ],
      },
    },
  },
  {
    id: "moussa-tahir-mahamat",
    name: "Moussa Tahir Mahamat",
    role: "editeur",
    photo: moussaPhoto,
    text: {
      fr: {
        title: "Éditeur indépendant",
        expertise: "Rédaction et normes journalistiques",
        bio: "Moussa supervise la rédaction des contenus de SaoCheck : il s'assure que les informations vérifiées sont bien rédigées, compréhensibles et fidèles aux faits. Il garantit que les articles publiés répondent aux normes journalistiques les plus strictes, dans le respect de l'objectivité et de la neutralité.",
        highlights: [
          "Supervision de la rédaction des contenus",
          "Respect des normes journalistiques",
          "Objectivité et neutralité des articles publiés",
        ],
      },
      en: {
        title: "Independent editor",
        expertise: "Writing and journalistic standards",
        bio: "Moussa oversees the writing of SaoCheck's content, making sure fact-checked information is well written, easy to understand and true to the facts. He ensures that published articles meet the strictest journalistic standards, with objectivity and neutrality.",
        highlights: [
          "Oversees the writing of content",
          "Upholds journalistic standards",
          "Objectivity and neutrality of published articles",
        ],
      },
      ar: {
        title: "محرّر مستقل",
        expertise: "الكتابة والمعايير الصحفية",
        bio: "يشرف موسى على تحرير محتويات SaoCheck، فيتأكد من أن المعلومات المتحقَّق منها مكتوبة جيدًا ومفهومة وأمينة للوقائع. ويضمن أن المقالات المنشورة تستوفي أدق المعايير الصحفية، مع احترام الموضوعية والحياد.",
        highlights: ["الإشراف على تحرير المحتويات", "احترام المعايير الصحفية", "موضوعية المقالات المنشورة وحيادها"],
      },
    },
  },
];

/** Membres de l'équipe dans la langue demandée. `order` est leur place dans l'équipe (couleur d'avatar stable). */
export function getTeamMembers(language: Language): TeamMember[] {
  return MEMBERS.map(({ text, ...member }, order) => ({ ...member, ...text[language], order }));
}

/** Membres de l'équipe dans la langue choisie par le visiteur. */
export function useTeamMembers(): TeamMember[] {
  const { language } = useLanguage();
  return useMemo(() => getTeamMembers(language), [language]);
}
