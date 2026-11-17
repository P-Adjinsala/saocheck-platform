import { useMemo } from "react";
import { useLanguage } from "../context/LanguageContext";
import type { Language } from "../i18n";
import type { Localized } from "../i18n/localized";

// Source unique de vérité éditoriale SaoCheck.
// Réutiliser ces constantes partout : filtres, recherche, cartes, URL, formulaires.

// Adapter les chemins à votre routeur. Arborescence du cahier, section 58.
export const ROUTES = {
  home: "/",
  verifications: "/verifications",
  verdicts: "/comment-nous-travaillons/nos-verdicts",
  methodologie: "/comment-nous-travaillons/methodologie",
  education: "/education-aux-medias",
  activites: "/nos-activites",
  aPropos: "/a-propos",
  saocheckWenaklabs: "/a-propos/saocheck-et-wenaklabs",
  soumettre: "/participez/soumettre-une-information", // formulaire public ; /soumettre reste réservé au tableau de bord
  recherche: "/verifications", // la liste des vérifications gère déjà ?q=
  sources: "/comment-nous-travaillons/nos-sources",
  principes: "/comment-nous-travaillons/nos-principes",
  politiqueCorrection: "/comment-nous-travaillons/politique-de-correction",
  signalerErreur: "/participez/signaler-une-erreur",
  equipe: "/a-propos/equipe-editoriale",
  financement: "/a-propos/financement-et-transparence",
  partenaires: "/a-propos/partenaires",
  // Observatoire de l'information : chiffres publics de la veille et historique des corrections.
  observatoire: "/comment-nous-travaillons/observatoire",
  corrections: "/comment-nous-travaillons/observatoire#corrections",
  correctionsAncienne: "/comment-nous-travaillons/corrections-et-mises-a-jour", // redirigée vers l'observatoire
  proposerSujet: "/participez/proposer-un-sujet",
  contact: "/contact",
  confidentialite: "/politique-de-confidentialite",
  mentionsLegales: "/mentions-legales",
  presse: "/presse-et-partenariats",
} as const;

export type Verdict = {
  key: VerdictKey;
  label: string;
  className: string;
  solid: string; // couleur pleine, pour les remplissages au survol
  ink: string; // encre du tampon de verdict (components/public/VerdictStamp)
  description: string;
};

export type Thematique = {
  key: ThematiqueKey;
  label: string;
};

/* Les 8 verdicts officiels (cahier, section 9). Aucun autre libellé n'est autorisé.
 * Les couleurs sont communes à toutes les langues ; les libellés et définitions sont traduits plus bas. */
const VERDICT_STYLES = [
  { key: "vrai", className: "bg-green-100 text-green-800", solid: "bg-green-600", ink: "text-green-700" },
  { key: "faux", className: "bg-red-100 text-red-800", solid: "bg-red-600", ink: "text-red-700" },
  { key: "trompeur", className: "bg-orange-100 text-orange-800", solid: "bg-orange-500", ink: "text-orange-600" },
  { key: "non-prouve", className: "bg-gray-200 text-gray-800", solid: "bg-gray-600", ink: "text-gray-600" },
  { key: "hors-contexte", className: "bg-yellow-100 text-yellow-800", solid: "bg-yellow-600", ink: "text-yellow-700" },
  { key: "satire", className: "bg-purple-100 text-purple-800", solid: "bg-purple-600", ink: "text-purple-700" },
  { key: "exagere", className: "bg-amber-100 text-amber-800", solid: "bg-amber-600", ink: "text-orange-800" },
  { key: "sous-estime", className: "bg-blue-100 text-blue-800", solid: "bg-blue-600", ink: "text-blue-700" },
] as const;

export type VerdictKey = (typeof VERDICT_STYLES)[number]["key"];

type VerdictText = { label: string; description: string };

const VERDICT_TEXTS: Localized<Record<VerdictKey, VerdictText>> = {
  fr: {
    vrai: {
      label: "Vrai",
      description: "L'affirmation correspond aux faits et aux éléments de preuve disponibles au moment de la vérification.",
    },
    faux: { label: "Faux", description: "L'affirmation est contredite par les éléments de preuve disponibles." },
    trompeur: {
      label: "Trompeur",
      description: "L'affirmation contient un ou plusieurs éléments exacts, mais leur présentation conduit à une interprétation trompeuse.",
    },
    "non-prouve": {
      label: "Non prouvé",
      description:
        "Les éléments disponibles ne permettent pas de confirmer ou d'infirmer suffisamment l'affirmation au moment de la vérification.",
    },
    "hors-contexte": {
      label: "Hors contexte",
      description:
        "Le contenu ou l'information existe réellement, mais il est présenté dans un contexte différent de celui dans lequel il a été produit, ce qui peut induire le public en erreur.",
    },
    satire: {
      label: "Satire",
      description:
        "Le contenu relève de la satire, de la parodie ou de l'humour et ne doit pas être interprété comme une information factuelle.",
    },
    exagere: {
      label: "Exagéré",
      description:
        "L'affirmation repose sur un élément réel, mais amplifie sa portée, son importance ou son ampleur au-delà de ce que montrent les preuves disponibles.",
    },
    "sous-estime": {
      label: "Sous-estimé",
      description: "L'affirmation minimise une réalité ou son ampleur par rapport aux éléments disponibles.",
    },
  },
  en: {
    vrai: { label: "True", description: "The claim matches the facts and the evidence available at the time of the fact-check." },
    faux: { label: "False", description: "The claim is contradicted by the available evidence." },
    trompeur: {
      label: "Misleading",
      description: "The claim contains one or more accurate elements, but the way they are presented leads to a misleading interpretation.",
    },
    "non-prouve": {
      label: "Unproven",
      description: "The available evidence is not sufficient to confirm or refute the claim at the time of the fact-check.",
    },
    "hors-contexte": {
      label: "Out of context",
      description:
        "The content or information is genuine, but it is presented in a context different from the one in which it was produced, which may mislead the public.",
    },
    satire: {
      label: "Satire",
      description: "The content is satire, parody or humour and should not be read as factual information.",
    },
    exagere: {
      label: "Exaggerated",
      description:
        "The claim is based on something real, but inflates its scope, importance or scale beyond what the available evidence shows.",
    },
    "sous-estime": {
      label: "Understated",
      description: "The claim downplays a reality or its scale compared with the available evidence.",
    },
  },
  ar: {
    vrai: { label: "صحيح", description: "يتطابق الادعاء مع الوقائع ومع الأدلة المتاحة وقت التحقق." },
    faux: { label: "خطأ", description: "تتعارض الأدلة المتاحة مع الادعاء." },
    trompeur: {
      label: "مضلِّل",
      description: "يتضمّن الادعاء عنصرًا صحيحًا أو أكثر، لكن طريقة عرضها تقود إلى تفسير مضلِّل.",
    },
    "non-prouve": {
      label: "غير مُثبَت",
      description: "لا تكفي الأدلة المتاحة لتأكيد الادعاء أو نفيه وقت التحقق.",
    },
    "hors-contexte": {
      label: "خارج السياق",
      description: "المحتوى أو المعلومة موجودان فعلًا، لكنهما يُعرضان في سياق مختلف عن السياق الذي أُنتجا فيه، ما قد يضلّل الجمهور.",
    },
    satire: {
      label: "ساخر",
      description: "المحتوى من قبيل السخرية أو المحاكاة الساخرة أو الفكاهة، ولا ينبغي فهمه على أنه معلومة واقعية.",
    },
    exagere: {
      label: "مُبالَغ فيه",
      description: "يستند الادعاء إلى عنصر حقيقي، لكنه يضخّم نطاقه أو أهميته أو حجمه بما يتجاوز ما تُظهره الأدلة المتاحة.",
    },
    "sous-estime": {
      label: "مُهوَّن منه",
      description: "يقلّل الادعاء من شأن واقع ما أو من حجمه مقارنةً بالأدلة المتاحة.",
    },
  },
};

/* Les 11 thématiques officielles (cahier, sections 10 et 31). */
const THEMATIQUE_KEYS = [
  "politique-gouvernance",
  "sante",
  "economie",
  "education",
  "securite",
  "environnement-climat",
  "societe",
  "droits-humains",
  "conflits",
  "elections",
  "genre",
] as const;

export type ThematiqueKey = (typeof THEMATIQUE_KEYS)[number];

const THEMATIQUE_LABELS: Localized<Record<ThematiqueKey, string>> = {
  fr: {
    "politique-gouvernance": "Politique et gouvernance",
    sante: "Santé",
    economie: "Économie",
    education: "Éducation",
    securite: "Sécurité",
    "environnement-climat": "Environnement et climat",
    societe: "Société",
    "droits-humains": "Droits humains",
    conflits: "Conflits",
    elections: "Élections",
    genre: "Genre",
  },
  en: {
    "politique-gouvernance": "Politics and governance",
    sante: "Health",
    economie: "Economy",
    education: "Education",
    securite: "Security",
    "environnement-climat": "Environment and climate",
    societe: "Society",
    "droits-humains": "Human rights",
    conflits: "Conflicts",
    elections: "Elections",
    genre: "Gender",
  },
  ar: {
    "politique-gouvernance": "السياسة والحوكمة",
    sante: "الصحة",
    economie: "الاقتصاد",
    education: "التعليم",
    securite: "الأمن",
    "environnement-climat": "البيئة والمناخ",
    societe: "المجتمع",
    "droits-humains": "حقوق الإنسان",
    conflits: "النزاعات",
    elections: "الانتخابات",
    genre: "النوع الاجتماعي",
  },
};

type EditorialVocabulary = {
  verdicts: Verdict[];
  verdictsByKey: Record<string, Verdict | undefined>;
  thematiques: Thematique[];
  thematiquesByKey: Record<string, Thematique | undefined>;
};

/** Verdicts et thématiques dans la langue demandée. */
export function getEditorialVocabulary(language: Language): EditorialVocabulary {
  const verdicts = VERDICT_STYLES.map((style) => ({ ...style, ...VERDICT_TEXTS[language][style.key] }));
  const thematiques = THEMATIQUE_KEYS.map((key) => ({ key, label: THEMATIQUE_LABELS[language][key] }));
  return {
    verdicts,
    verdictsByKey: Object.fromEntries(verdicts.map((verdict) => [verdict.key, verdict])),
    thematiques,
    thematiquesByKey: Object.fromEntries(thematiques.map((thematique) => [thematique.key, thematique])),
  };
}

/** Verdicts et thématiques dans la langue choisie par le visiteur (portail public). */
export function useEditorialVocabulary(): EditorialVocabulary {
  const { language } = useLanguage();
  return useMemo(() => getEditorialVocabulary(language), [language]);
}

/* Versions françaises, pour le tableau de bord et tout code hors du portail public. */
const FRENCH = getEditorialVocabulary("fr");
export const VERDICTS: Verdict[] = FRENCH.verdicts;
// Même type qu'avant la traduction (les écrans du tableau de bord lisent ces objets directement).
export const VERDICTS_BY_KEY = FRENCH.verdictsByKey as Record<string, Verdict>;
export const THEMATIQUES: Thematique[] = FRENCH.thematiques;
export const THEMATIQUES_BY_KEY = FRENCH.thematiquesByKey as Record<string, Thematique>;
