// Modèle d'un fact-check publié, conforme au cahier (sections 12 à 24, 28, 37, 43).
// C'est la forme exacte renvoyée par l'API publique (/public/fact-checks) ; les dates sont au format ISO.

export type SourceType = "primaire" | "secondaire" | "expert";

export type Source = {
  label: string;
  url?: string;
  type?: SourceType;
  // Intérêt éventuel de la source, à signaler lorsqu'il peut influencer l'appréciation de la preuve.
  interest?: string;
};

export type Evidence = {
  image?: string;
  alt: string;
  caption: string;
  source: string;
  credit?: string;
  date?: string;
};

export type OriginalPost = {
  platform: string;
  url?: string;
  author?: string;
  publishedAt?: string;
  archiveUrl?: string;
  archivedAt?: string;
  deleted?: boolean;
};

export type Correction = {
  date: string;
  reason: string;
  text: string;
  kind?: "correction" | "mise-a-jour"; // « correction » par défaut
};

/** Article complet, tel que renvoyé par GET /public/fact-checks/{slug}. */
export type FactCheck = {
  slug: string;
  lang: "fr" | "en";
  translationSlug?: string; // lien vers la version dans l'autre langue

  verdict: string; // clé de VERDICTS
  thematique: string; // clé principale de THEMATIQUES
  secondaryThematiques?: string[];

  title: string;
  excerpt: string; // court résumé pour les cartes (accueil, listes)
  claim: string; // « Ce qui est affirmé »
  context: string;
  process: string[]; // démarche de vérification, étape par étape
  evidence?: Evidence[];
  sources: Source[];
  originalPost?: OriginalPost;
  contact?: { party: string; contactedAt?: string; response?: string };
  conclusion: string;

  image?: string;
  imageAlt?: string;
  imageCaption?: string;
  imageCredit?: string;

  publishedAt: string;
  updatedAt?: string;
  verifiedBy: string;
  editedBy: string;
  approvedBy: string; // rédacteur en chef
  corrections?: Correction[];
};

/** Version courte d'un article pour les cartes et les listes (GET /public/fact-checks). */
export type FactCheckCard = Pick<
  FactCheck,
  "slug" | "lang" | "verdict" | "thematique" | "title" | "excerpt" | "image" | "imageAlt" | "publishedAt" | "updatedAt"
>;

/** Ligne de la page « Corrections et mises à jour » (GET /public/corrections). */
export type CorrectionEntry = {
  date: string;
  kind: "correction" | "mise-a-jour";
  text: string;
  slug: string;
  title: string;
  lang: FactCheck["lang"];
};
