import { verificationImages } from "../pages/public/portailImages";

// Modèle d'un fact-check conforme au cahier (sections 12 à 24, 28, 37, 43).
// Les dates sont au format ISO (AAAA-MM-JJ). Le même modèle servira pour l'API et le CMS.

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
  imageAlt: string;
  imageCaption?: string;
  imageCredit?: string;

  publishedAt: string;
  updatedAt?: string;
  verifiedBy: string;
  editedBy: string;
  approvedBy: string; // rédacteur en chef
  corrections?: Correction[];
};

const defaults = {
  lang: "fr" as const,
  verifiedBy: "À renseigner",
  editedBy: "À renseigner",
  approvedBy: "À renseigner",
};

// TODO API : remplacer par GET /api/fact-checks. Source unique : l'accueil, la liste et la fiche lisent ici.
// Données d'exemple (verdicts, dates, textes) : à ne pas publier telles quelles.
export const factChecks: FactCheck[] = [
  {
    ...defaults,
    slug: "analyse-image-incident-frontalier",
    verdict: "hors-contexte",
    thematique: "securite",
    title: "Hors contexte : cette image ne montre pas un incident frontalier récent",
    excerpt: "L'image partagée date en réalité de 2019 et a été prise dans une autre région.",
    claim: "Une publication présente cette image comme celle d'un incident survenu récemment à la frontière.",
    context: "La publication circule depuis plusieurs jours et est présentée comme la preuve d'un événement actuel.",
    process: [
      "Nous avons retrouvé l'origine de l'image par recherche inversée.",
      "Nous avons comparé l'image aux archives disponibles.",
      "Nous avons comparé les dates de première publication.",
    ],
    sources: [
      { label: "Publication originale", type: "primaire" },
      { label: "Archive de la publication", type: "primaire" },
    ],
    originalPost: { platform: "Facebook" },
    conclusion: "L'image date de 2019 et a été prise dans une autre région. Elle est présentée dans un contexte qui n'est pas le sien.",
    image: verificationImages[0],
    imageAlt: "Image partagée sur les réseaux sociaux à propos d'un incident frontalier",
    imageCaption: "Image analysée par SaoCheck",
    publishedAt: "2026-10-15",
  },
  {
    ...defaults,
    slug: "taxe-monnaie-electronique",
    verdict: "faux",
    thematique: "economie",
    title: "Faux : aucune modification de la taxe sur la monnaie électronique n'a été votée",
    excerpt: "Aucune modification de la taxe sur la monnaie électronique n'a été votée à l'Assemblée nationale.",
    claim: "Une rumeur affirme que l'Assemblée nationale a voté une modification de la taxe sur la monnaie électronique.",
    context: "La rumeur circule sur les messageries et inquiète les utilisateurs de services de paiement mobile.",
    process: [
      "Nous avons recherché les textes et comptes rendus de l'Assemblée nationale.",
      "Nous avons comparé la rumeur aux documents officiels disponibles.",
    ],
    sources: [{ label: "Documents officiels de l'Assemblée nationale", type: "primaire" }],
    conclusion: "Aucun texte voté ne modifie cette taxe. La rumeur n'est pas fondée.",
    image: verificationImages[1],
    imageAlt: "Illustration d'une rumeur sur la taxe sur la monnaie électronique",
    publishedAt: "2026-10-14",
  },
  {
    ...defaults,
    slug: "calendrier-examens-d-etat",
    verdict: "vrai",
    thematique: "education",
    title: "Vrai : le calendrier des examens d'État est conforme aux déclarations du ministre",
    excerpt: "Le calendrier des examens d'État est officiel et conforme aux déclarations du ministre.",
    claim: "Un calendrier des examens d'État attribué au ministère de l'Éducation circule en ligne.",
    context: "Le calendrier est largement partagé avant le début de la période d'examens.",
    process: [
      "Nous avons comparé le calendrier au communiqué officiel du ministère.",
      "Nous avons comparé les dates avec les déclarations publiques du ministre.",
    ],
    sources: [{ label: "Communiqué du ministère de l'Éducation", type: "primaire" }],
    conclusion: "Le calendrier correspond au communiqué officiel et aux déclarations du ministre.",
    image: verificationImages[2],
    imageAlt: "Communiqué du ministère de l'Éducation sur le calendrier des examens",
    publishedAt: "2026-08-04",
  },
  {
    ...defaults,
    slug: "decret-bourses-d-etudes",
    verdict: "vrai",
    thematique: "education",
    title: "Vrai : le décret sur les bourses d'études qui circule sur WhatsApp est authentique",
    excerpt: "Le document circulant sur WhatsApp concernant les bourses d'études est authentique.",
    claim: "Un document présenté comme un décret officiel sur les bourses d'études circule sur WhatsApp.",
    context: "Le document est transmis en chaîne sans indication de source.",
    process: [
      "Nous avons recherché le texte dans les publications officielles.",
      "Nous avons comparé le document partagé à la version officielle.",
    ],
    sources: [{ label: "Publication officielle du décret", type: "primaire" }],
    conclusion: "Le document partagé correspond au texte officiel.",
    image: verificationImages[3],
    imageAlt: "Document officiel relatif aux bourses d'études",
    publishedAt: "2026-08-02",
  },
  {
    ...defaults,
    slug: "reseau-desinformation-climat",
    verdict: "faux",
    thematique: "environnement-climat",
    title: "Faux : un réseau de comptes coordonnés diffuse de fausses informations sur le climat",
    excerpt: "Analyse d'un réseau de comptes coordonnés diffusant de fausses informations sur le climat.",
    claim: "Plusieurs comptes diffusent les mêmes affirmations sur le climat présentées comme des faits établis.",
    context: "Les publications se ressemblent et apparaissent presque en même temps sur plusieurs comptes.",
    process: [
      "Nous avons comparé les dates et les contenus des publications.",
      "Nous avons confronté les affirmations aux données scientifiques disponibles.",
    ],
    sources: [{ label: "Données climatiques officielles", type: "primaire" }],
    conclusion: "Les affirmations diffusées sont contredites par les données disponibles.",
    image: verificationImages[4],
    imageAlt: "Schéma d'un réseau de comptes coordonnés sur les réseaux sociaux",
    publishedAt: "2026-07-30",
  },
  {
    ...defaults,
    slug: "promesses-electorales-debat-national",
    verdict: "non-prouve",
    thematique: "elections",
    title: "Non prouvé : les éléments disponibles ne permettent pas de trancher sur ces promesses électorales",
    excerpt: "Examen des déclarations publiques faites lors du dernier débat national.",
    claim: "Des promesses faites lors du dernier débat national sont présentées comme déjà engagées.",
    context: "Les déclarations sont reprises sans référence aux documents correspondants.",
    process: [
      "Nous avons relu les déclarations publiques du débat.",
      "Nous avons recherché des documents officiels confirmant ces engagements.",
    ],
    sources: [{ label: "Enregistrement du débat national", type: "primaire" }],
    conclusion: "Aucun document disponible ne permet de confirmer ou d'infirmer ces engagements.",
    image: verificationImages[5],
    imageAlt: "Débat national sur les promesses électorales",
    publishedAt: "2026-07-28",
  },
];

export function getFactCheckBySlug(slug?: string): FactCheck | undefined {
  return factChecks.find((item) => item.slug === slug);
}

export function getLatestFactChecks(limit = 6): FactCheck[] {
  return [...factChecks]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, limit);
}

export function getRelatedFactChecks(current: FactCheck, limit = 3): FactCheck[] {
  return factChecks
    .filter((item) => item.slug !== current.slug && item.thematique === current.thematique)
    .slice(0, limit);
}
