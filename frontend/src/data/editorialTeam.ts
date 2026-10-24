import { useMemo } from "react";
import { useLanguage } from "../context/LanguageContext";
import type { Language } from "../i18n";
import type { Localized } from "../i18n/localized";

// Équipe éditoriale (cahier, sections 31 et 55) : les personnes qui jouent un rôle significatif
// dans la production éditoriale. À renseigner avec les informations validées par chaque personne.

export type TeamRole = "redacteur-en-chef" | "editeur" | "fact-checker";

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
  fr: { "redacteur-en-chef": "Rédaction en chef", editeur: "Édition", "fact-checker": "Vérification" },
  en: { "redacteur-en-chef": "Editor-in-chief", editeur: "Editing", "fact-checker": "Fact-checking" },
  ar: { "redacteur-en-chef": "رئاسة التحرير", editeur: "التحرير", "fact-checker": "التحقق" },
};

// Ordre d'affichage des groupes.
export const TEAM_ROLE_ORDER: TeamRole[] = ["redacteur-en-chef", "editeur", "fact-checker"];

// Exemple de fiche à copier :
// {
//   id: "prenom-nom",
//   name: "Prénom Nom",
//   role: "fact-checker",
//   text: {
//     fr: { title: "Fact-checker", expertise: "Vérification d'images, OSINT", bio: "Courte biographie (2 à 3 phrases)." },
//     en: { title: "Fact-checker", expertise: "Image verification, OSINT", bio: "Short biography (2 to 3 sentences)." },
//     ar: { title: "مدقق معلومات", expertise: "التحقق من الصور، OSINT", bio: "نبذة قصيرة (جملتان إلى ثلاث)." },
//   },
// },
// MEMBRES FICTIFS pour la maquette : à remplacer par les vraies personnes, avec leur accord.
const MEMBERS: MemberRecord[] = [
  {
    id: "amina-hassan",
    name: "Amina Hassan",
    role: "redacteur-en-chef",
    text: {
      fr: {
        title: "Rédactrice en chef",
        expertise: "Éthique éditoriale, vérification des faits",
        bio: "Garante de la rigueur et de l'indépendance éditoriale de chaque vérification publiée par SaoCheck.",
      },
      en: {
        title: "Editor-in-chief",
        expertise: "Editorial ethics, fact-checking",
        bio: "Guarantees the rigour and editorial independence of every fact-check published by SaoCheck.",
      },
      ar: {
        title: "رئيسة التحرير",
        expertise: "أخلاقيات التحرير، التحقق من الأخبار",
        bio: "تضمن الدقة والاستقلالية التحريرية لكل تحقق تنشره SaoCheck.",
      },
    },
  },
  {
    id: "mahamat-oumar",
    name: "Mahamat Oumar",
    role: "editeur",
    text: {
      fr: {
        title: "Éditeur",
        expertise: "Relecture, sources et méthodologie",
        bio: "Relit et valide chaque vérification avant publication, en veillant à la clarté des preuves présentées.",
      },
      en: {
        title: "Editor",
        expertise: "Review, sources and methodology",
        bio: "Reviews and approves every fact-check before publication, making sure the evidence is presented clearly.",
      },
      ar: {
        title: "محرّر",
        expertise: "المراجعة والمصادر والمنهجية",
        bio: "يراجع كل تحقق ويعتمده قبل النشر، مع الحرص على وضوح الأدلة المعروضة.",
      },
    },
  },
  {
    id: "fatime-abakar",
    name: "Fatimé Abakar",
    role: "fact-checker",
    text: {
      fr: {
        title: "Fact-checkeuse",
        expertise: "Images, vidéos et OSINT",
        bio: "Retrouve l'origine des images et des vidéos qui circulent en ligne et documente leur contexte.",
      },
      en: {
        title: "Fact-checker",
        expertise: "Images, videos and OSINT",
        bio: "Traces the origin of images and videos circulating online and documents their context.",
      },
      ar: {
        title: "مدققة معلومات",
        expertise: "الصور ومقاطع الفيديو وOSINT",
        bio: "تتتبّع أصل الصور ومقاطع الفيديو المتداولة على الإنترنت وتوثّق سياقها.",
      },
    },
  },
  {
    id: "ibrahim-saleh",
    name: "Ibrahim Saleh",
    role: "fact-checker",
    text: {
      fr: {
        title: "Fact-checker",
        expertise: "Données et politiques publiques",
        bio: "Vérifie les chiffres et les déclarations publiques à partir de documents et de données officiels.",
      },
      en: {
        title: "Fact-checker",
        expertise: "Data and public policy",
        bio: "Checks figures and public statements against official documents and data.",
      },
      ar: {
        title: "مدقق معلومات",
        expertise: "البيانات والسياسات العامة",
        bio: "يتحقق من الأرقام والتصريحات العامة استنادًا إلى الوثائق والبيانات الرسمية.",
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
