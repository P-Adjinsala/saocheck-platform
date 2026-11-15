import { useMemo } from "react";
import { useLanguage } from "../context/LanguageContext";
import type { Language } from "../i18n";
import type { Localized } from "../i18n/localized";
import denisPhoto from "../assets/equipe/denis-ngardiguina.jpg";
import moussaPhoto from "../assets/equipe/moussa-tahir-mahamat.jpg";
import ousmanePhoto from "../assets/equipe/ousmane-tomota.jpg";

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
  bio: string; // courte biographie professionnelle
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
        title: "Responsable de la vérification et du design",
        expertise: "Vérification des faits et design",
        bio: "Denis joue un rôle central dans le processus de vérification des faits chez SaoCheck. Il analyse minutieusement les informations pour en déterminer la véracité, en croisant les sources et en s'assurant que chaque donnée est exacte avant publication. Il s'occupe également du design de la plateforme, pour que les contenus soient présentés de manière claire, attrayante et accessible.",
      },
      en: {
        title: "Head of fact-checking and design",
        expertise: "Fact-checking and design",
        bio: "Denis plays a central role in SaoCheck's fact-checking process. He carefully analyses information to establish whether it is accurate, cross-checking sources and making sure every piece of data is correct before publication. He also looks after the platform's design, so that content is presented in a clear, attractive and accessible way.",
      },
      ar: {
        title: "مسؤول التحقق والتصميم",
        expertise: "التحقق من الأخبار والتصميم",
        bio: "يؤدي دوني دورًا محوريًا في عملية التحقق من الأخبار في SaoCheck. يحلّل المعلومات بدقة ليتأكد من صحتها، فيقارن بين المصادر ويتحقق من كل معطى قبل النشر. ويتولى أيضًا تصميم المنصة لتُعرض المحتويات بطريقة واضحة وجذابة ومتاحة للجميع.",
      },
    },
  },
  {
    id: "ousmane-tomota",
    name: "Ousmane Tomota",
    role: "communication",
    photo: ousmanePhoto,
    text: {
      fr: {
        title: "Responsable de la communication et de la formation",
        expertise: "Communication et éducation aux médias",
        bio: "Ousmane développe et met en œuvre les stratégies qui font connaître la plateforme et sensibilisent le public aux enjeux de la désinformation. Il organise des sessions de formation destinées aux citoyens, aux journalistes et aux institutions sur l'importance de la vérification des faits et les bonnes pratiques médiatiques.",
      },
      en: {
        title: "Head of communication and training",
        expertise: "Communication and media literacy",
        bio: "Ousmane designs and carries out the strategies that promote the platform and raise public awareness of disinformation. He runs training sessions for citizens, journalists and institutions on the importance of fact-checking and good media practices.",
      },
      ar: {
        title: "مسؤول التواصل والتدريب",
        expertise: "التواصل والتربية على وسائل الإعلام",
        bio: "يضع عثمان الاستراتيجيات التي تعرّف بالمنصة وتوعّي الجمهور بمخاطر التضليل وينفّذها. وينظّم دورات تدريبية للمواطنين والصحفيين والمؤسسات حول أهمية التحقق من الأخبار والممارسات الإعلامية الجيدة.",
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
      },
      en: {
        title: "Independent editor",
        expertise: "Writing and journalistic standards",
        bio: "Moussa oversees the writing of SaoCheck's content, making sure fact-checked information is well written, easy to understand and true to the facts. He ensures that published articles meet the strictest journalistic standards, with objectivity and neutrality.",
      },
      ar: {
        title: "محرّر مستقل",
        expertise: "الكتابة والمعايير الصحفية",
        bio: "يشرف موسى على تحرير محتويات SaoCheck، فيتأكد من أن المعلومات المتحقَّق منها مكتوبة جيدًا ومفهومة وأمينة للوقائع. ويضمن أن المقالات المنشورة تستوفي أدق المعايير الصحفية، مع احترام الموضوعية والحياد.",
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
