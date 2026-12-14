import { htmlToText, countWords } from "../../../components/editor/RichTextEditor";
import type { ImageValue } from "../../../components/editor/EditorFields";
import type { Correction, Evidence, OriginalPost, Source } from "../../../types/factCheck";
import type { MediaCategory } from "../../../data/mediaResources";
import type { Attachment, CourseExtrasData, FactCheckStatus } from "../../../services/editorial";

/* ================================================================== */
/* Modèle d'une publication dans l'espace d'édition                    */
/* ------------------------------------------------------------------ */
/* Il reprend les structures du portail public :                       */
/*  - FactCheck (types/factCheck.ts) pour les vérifications ;          */
/*  - présentation et modules (ContentBlock) pour les cours            */
/*    d'éducation aux médias (EMI) ;                                   */
/*  - un corps libre pour les articles et rapports.                    */
/* Les champs de texte long sont stockés en HTML (éditeur riche).      */
/* ================================================================== */

export type PubType = "verification" | "article" | "cours" | "rapport";
/** Pas de relecture obligatoire : brouillon, puis publication directe. */
export type PubStatus = "draft" | "published" | "archived";
export type Kind = "factcheck" | "resource" | "article";

export const TYPE_ORDER: PubType[] = ["verification", "article", "cours", "rapport"];
export const STATUS_ORDER: PubStatus[] = ["draft", "published", "archived"];

/** Types qui proposent des documents à télécharger (PDF, Word). */
export const hasAttachments = (type: PubType) => type === "rapport" || type === "cours";

export const kindOf = (type: PubType): Kind =>
  type === "verification" ? "factcheck" : type === "cours" ? "resource" : "article";

/** Module d'un cours : mêmes champs que ContentBlock, textes longs en HTML. */
export interface EditorBlock {
  title: string;
  /** Durée indicative d'un module de parcours (« 45 à 60 minutes ») ; vide pour une leçon. */
  duration?: string;
  paras: string; // HTML (paragraphes avant la liste)
  highlight: string;
  listIntro: string;
  listItems: string[];
  after: string; // HTML (paragraphes après la liste)
  ctaLabel: string;
  ctaTo: string;
  subs: EditorBlock[];
}

export interface Publication {
  /** Identifiant dans l'API ; vide tant que la publication n'est pas enregistrée. */
  id: string;
  type: PubType;
  /** Étape affichée (commune à tous les types). */
  status: PubStatus;
  /** Étape détaillée d'une vérification dans le circuit éditorial de l'API. */
  stage?: FactCheckStatus;
  /** Vrai pour une ligne de liste : le contenu complet est chargé à l'ouverture. */
  partial?: boolean;
  /** Nombre de mots calculé par l'API (lignes de liste). */
  words?: number;
  /** Éléments obligatoires manquants selon l'API, pour la version enregistrée (vide : prête à publier). */
  missing?: string[];
  authorId?: string | null;
  lang: "fr" | "en";
  slug: string;
  title: string;
  summary: string; // excerpt (vérification) ou description (cours)
  thematique: string;
  secondaryThematiques: string[];
  author: string;
  updatedAt: string;
  publishedAt?: string;
  views: number;
  image: ImageValue;

  /* Vérification */
  verdict: string;
  /** Affirmation vérifiée, courte et facultative : recherche « Déjà vérifié ? » et données pour Google. */
  claim: string; // HTML
  originalPost: OriginalPost;
  /** Texte de la vérification (modèle libre) : un seul texte, organisé par la rédaction. */
  context: string; // HTML
  /** Anciennes parties imposées (démarche, conclusion) : regroupées dans le texte à l'ouverture. */
  process: string[];
  evidence: Evidence[];
  contact: { enabled: boolean; party: string; contactedAt: string; response: string };
  sources: Source[];
  conclusion: string; // HTML
  verifiedBy: string;
  editedBy: string;
  approvedBy: string;
  /** Corrections et mises à jour déjà publiées (lecture seule). */
  corrections: Correction[];
  /** Note obligatoire pour modifier une vérification déjà publiée. */
  change: { kind: "correction" | "mise-a-jour"; reason: string; text: string };

  /* Cours EMI */
  category: MediaCategory;
  icon: string;
  intro: string; // HTML
  blocks: EditorBlock[];
  /** Parcours de formation : fiche pédagogique, objectifs, quiz, évaluation pratique, conclusion, guide du formateur. */
  course: CourseExtrasData;

  /* Article / rapport */
  body: string; // HTML

  /* Rapport et cours EMI : documents téléchargeables par les visiteurs */
  attachments: Attachment[];
}

export const MEDIA_ICONS = [
  "fact_check",
  "image_search",
  "lightbulb",
  "psychology_alt",
  "shield",
  "smart_toy",
  "travel_explore",
  "videocam",
  "campaign",
  "school",
  "menu_book",
  "policy",
];

export const emptyBlock = (): EditorBlock => ({
  title: "",
  paras: "",
  highlight: "",
  listIntro: "",
  listItems: [],
  after: "",
  ctaLabel: "",
  ctaTo: "",
  subs: [],
});

export const emptyCourse = (): CourseExtrasData => ({
  sheet: { domain: "Éducation aux médias et à l'information", level: "", duration: "", modality: "", audience: "", competence: "" },
  objectives: [],
  quiz: [],
  passScore: 80,
  practical: "",
  conclusion: "",
  trainerGuide: "",
});

export const emptyQuestion = (): CourseExtrasData["quiz"][number] => ({ question: "", options: ["", ""], answer: 0, explanation: "" });

/** Vrai si le parcours contient autre chose que les valeurs par défaut (sinon il n'est pas enregistré). */
export function hasCourseContent(course: CourseExtrasData): boolean {
  const { sheet } = course;
  return Boolean(
    sheet.level.trim() || sheet.duration.trim() || sheet.modality.trim() || sheet.audience.trim() || sheet.competence.trim() ||
      course.objectives.some((item) => item.trim()) ||
      course.quiz.length ||
      course.practical || course.conclusion || course.trainerGuide,
  );
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function createPublication(type: PubType, author = ""): Publication {
  return {
    id: "",
    type,
    status: "draft",
    lang: "fr",
    slug: "",
    title: "",
    summary: "",
    thematique: "societe",
    secondaryThematiques: [],
    author,
    updatedAt: new Date().toISOString().slice(0, 10),
    views: 0,
    image: { url: "", alt: "", caption: "", credit: "" },
    verdict: "",
    claim: "",
    originalPost: { platform: "", url: "", author: "", publishedAt: "", archiveUrl: "", archivedAt: "", deleted: false },
    context: "",
    process: [],
    evidence: [],
    contact: { enabled: false, party: "", contactedAt: "", response: "" },
    sources: [],
    conclusion: "",
    verifiedBy: "",
    editedBy: "",
    approvedBy: "",
    corrections: [],
    change: { kind: "correction", reason: "", text: "" },
    category: "verifier",
    icon: "fact_check",
    intro: "",
    blocks: [emptyBlock()],
    course: emptyCourse(),
    body: "",
    attachments: [],
  };
}

/* ------------------------------------------------------------------ */
/* Statistiques de lecture                                             */
/* ------------------------------------------------------------------ */

function blockHtml(block: EditorBlock): string {
  return [block.title, block.paras, block.highlight, block.listIntro, ...block.listItems, block.after, ...block.subs.map(blockHtml)].join(" ");
}

export function wordCount(pub: Publication): number {
  if (pub.partial && pub.words !== undefined) return pub.words;
  const kind = kindOf(pub.type);
  if (kind === "factcheck") {
    return countWords([pub.claim, pub.context, pub.conclusion, ...pub.process].join(" "));
  }
  if (kind === "resource") {
    return countWords([pub.intro, ...pub.blocks.map(blockHtml)].join(" "));
  }
  return countWords(pub.body);
}

export const readingMinutes = (pub: Publication) => Math.max(1, Math.round(wordCount(pub) / 200));

/* ------------------------------------------------------------------ */
/* Contrôles avant publication                                         */
/* ------------------------------------------------------------------ */

export interface Check {
  key: string;
  label: string;
  ok: boolean;
  section: string; // id de la section concernée
}

type Tr = (key: string, fallback: string) => string;

export function checklist(pub: Publication, tr: Tr): Check[] {
  const filled = (html: string) => htmlToText(html).length > 0;
  // Texte libre : les intertitres seuls (plan type inséré, pas encore rédigé) ne suffisent pas.
  const written = (html: string) => htmlToText(html.replace(/<h[1-6][^>]*>[\s\S]*?<\/h[1-6]>/gi, " ")).trim().length > 0;
  const kind = kindOf(pub.type);
  const imageOk = !pub.image.url || pub.image.alt.trim().length > 0;

  const common: Check[] = [
    { key: "title", label: tr("editor.check.title", "Titre renseigné"), ok: pub.title.trim().length >= 10, section: "essentiel" },
    { key: "summary", label: tr("editor.check.summary", "Résumé pour les cartes"), ok: pub.summary.trim().length >= 20, section: "essentiel" },
  ];

  if (kind === "factcheck") {
    return [
      ...common,
      { key: "verdict", label: tr("editor.check.verdict", "Verdict choisi"), ok: Boolean(pub.verdict), section: "verdict" },
      // Modèle libre : un seul texte, organisé par la rédaction (ce qui circule, contexte, démarche, conclusion).
      { key: "text", label: tr("editor.check.text", "Texte de la vérification"), ok: written(pub.context), section: "contexte" },
      { key: "sources", label: tr("editor.check.sources", "Au moins une source"), ok: pub.sources.some((s) => s.label.trim()), section: "sources" },
      { key: "image", label: tr("editor.check.image", "Texte alternatif de l'image"), ok: imageOk, section: "image" },
      // L'éditeur et le rédacteur en chef sont enregistrés par le circuit éditorial ;
      // seul le nom du fact-checker est indispensable (compte de l'auteur ou nom saisi).
      {
        key: "team",
        label: tr("editor.check.factChecker", "Fact-checker renseigné"),
        ok: Boolean(pub.verifiedBy.trim()),
        section: "equipe",
      },
    ];
  }

  if (kind === "resource") {
    return [
      ...common,
      { key: "intro", label: tr("editor.check.intro", "Introduction"), ok: filled(pub.intro), section: "introduction" },
      {
        key: "blocks",
        label: tr("editor.check.modules", "Au moins un module rédigé"),
        ok: pub.blocks.some((b) => b.title.trim() && (filled(b.paras) || b.listItems.some((i) => i.trim()))),
        section: "parties",
      },
      { key: "image", label: tr("editor.check.image", "Texte alternatif de l'image"), ok: imageOk, section: "image" },
    ];
  }

  return [
    ...common,
    { key: "body", label: tr("editor.check.body", "Corps de l'article"), ok: countWords(pub.body) >= 50, section: "corps" },
    { key: "image", label: tr("editor.check.image", "Texte alternatif de l'image"), ok: imageOk, section: "image" },
  ];
}
