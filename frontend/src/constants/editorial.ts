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
  corrections: "/comment-nous-travaillons/corrections-et-mises-a-jour",
  proposerSujet: "/participez/proposer-un-sujet",
  contact: "/contact",
  confidentialite: "/politique-de-confidentialite",
  mentionsLegales: "/mentions-legales",
  presse: "/presse-et-partenariats",
} as const;

export type Verdict = {
  key: string;
  label: string;
  className: string;
  solid: string; // couleur pleine, pour les remplissages au survol
  description: string;
};

export type Thematique = {
  key: string;
  label: string;
};

// Les 8 verdicts officiels (cahier, section 9). Aucun autre libellé n'est autorisé.
export const VERDICTS: Verdict[] = [
  {
    key: "vrai",
    label: "Vrai",
    className: "bg-green-100 text-green-800",
    solid: "bg-green-600",
    description: "L'affirmation correspond aux faits et aux éléments de preuve disponibles au moment de la vérification.",
  },
  {
    key: "faux",
    label: "Faux",
    className: "bg-red-100 text-red-800",
    solid: "bg-red-600",
    description: "L'affirmation est contredite par les éléments de preuve disponibles.",
  },
  {
    key: "trompeur",
    label: "Trompeur",
    className: "bg-orange-100 text-orange-800",
    solid: "bg-orange-500",
    description:
      "L'affirmation contient un ou plusieurs éléments exacts, mais leur présentation conduit à une interprétation trompeuse.",
  },
  {
    key: "non-prouve",
    label: "Non prouvé",
    className: "bg-gray-200 text-gray-800",
    solid: "bg-gray-600",
    description:
      "Les éléments disponibles ne permettent pas de confirmer ou d'infirmer suffisamment l'affirmation au moment de la vérification.",
  },
  {
    key: "hors-contexte",
    label: "Hors contexte",
    className: "bg-yellow-100 text-yellow-800",
    solid: "bg-yellow-600",
    description:
      "Le contenu ou l'information existe réellement, mais il est présenté dans un contexte différent de celui dans lequel il a été produit, ce qui peut induire le public en erreur.",
  },
  {
    key: "satire",
    label: "Satire",
    className: "bg-purple-100 text-purple-800",
    solid: "bg-purple-600",
    description:
      "Le contenu relève de la satire, de la parodie ou de l'humour et ne doit pas être interprété comme une information factuelle.",
  },
  {
    key: "exagere",
    label: "Exagéré",
    className: "bg-amber-100 text-amber-800",
    solid: "bg-amber-600",
    description:
      "L'affirmation repose sur un élément réel, mais amplifie sa portée, son importance ou son ampleur au-delà de ce que montrent les preuves disponibles.",
  },
  {
    key: "sous-estime",
    label: "Sous-estimé",
    className: "bg-blue-100 text-blue-800",
    solid: "bg-blue-600",
    description:
      "L'affirmation minimise une réalité ou son ampleur par rapport aux éléments disponibles.",
  },
];

export const VERDICTS_BY_KEY: Record<string, Verdict> = Object.fromEntries(
  VERDICTS.map((verdict) => [verdict.key, verdict])
);

// Les 11 thématiques officielles (cahier, sections 10 et 31).
export const THEMATIQUES: Thematique[] = [
  { key: "politique-gouvernance", label: "Politique et gouvernance" },
  { key: "sante", label: "Santé" },
  { key: "economie", label: "Économie" },
  { key: "education", label: "Éducation" },
  { key: "securite", label: "Sécurité" },
  { key: "environnement-climat", label: "Environnement et climat" },
  { key: "societe", label: "Société" },
  { key: "droits-humains", label: "Droits humains" },
  { key: "conflits", label: "Conflits" },
  { key: "elections", label: "Élections" },
  { key: "genre", label: "Genre" },
];

export const THEMATIQUES_BY_KEY: Record<string, Thematique> = Object.fromEntries(
  THEMATIQUES.map((thematique) => [thematique.key, thematique])
);
