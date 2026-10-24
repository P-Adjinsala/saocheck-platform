import type { ContentBlock } from "../../../components/public/ContentPageLayout";
import { htmlToText, countWords } from "../../../components/editor/RichTextEditor";
import type { ImageValue } from "../../../components/editor/EditorFields";
import type { Correction, Evidence, FactCheck, OriginalPost, Source } from "../../../data/factChecks";
import type { MediaCategory, MediaResource } from "../../../data/mediaResources";

/* ================================================================== */
/* Modèle d'une publication dans l'espace d'édition                    */
/* ------------------------------------------------------------------ */
/* Il reprend les structures du portail public :                       */
/*  - FactCheck (data/factChecks.ts) pour les vérifications ;          */
/*  - MediaResource (data/mediaResources.ts) pour les guides,          */
/*    cours et ressources d'éducation aux médias ;                     */
/*  - un corps libre pour les articles et rapports.                    */
/* Les champs de texte long sont stockés en HTML (éditeur riche).      */
/* ================================================================== */

export type PubType = "verification" | "article" | "guide" | "cours" | "ressource" | "rapport";
export type PubStatus = "draft" | "review" | "published" | "archived";
export type Kind = "factcheck" | "resource" | "article";

export const TYPE_ORDER: PubType[] = ["verification", "article", "guide", "cours", "ressource", "rapport"];
export const STATUS_ORDER: PubStatus[] = ["draft", "review", "published", "archived"];
export const NEXT_STATUS: Record<PubStatus, PubStatus> = { draft: "review", review: "published", published: "archived", archived: "draft" };

export const kindOf = (type: PubType): Kind =>
  type === "verification" ? "factcheck" : type === "guide" || type === "cours" || type === "ressource" ? "resource" : "article";

/** Partie d'un guide : mêmes champs que ContentBlock, textes longs en HTML. */
export interface EditorBlock {
  title: string;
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
  id: string;
  type: PubType;
  status: PubStatus;
  lang: "fr" | "en";
  slug: string;
  title: string;
  summary: string; // excerpt (vérification) ou description (guide)
  thematique: string;
  secondaryThematiques: string[];
  author: string;
  updatedAt: string;
  publishedAt?: string;
  views: number;
  image: ImageValue;

  /* Vérification */
  verdict: string;
  claim: string; // HTML
  originalPost: OriginalPost;
  context: string; // HTML
  process: string[];
  evidence: Evidence[];
  contact: { enabled: boolean; party: string; contactedAt: string; response: string };
  sources: Source[];
  conclusion: string; // HTML
  verifiedBy: string;
  editedBy: string;
  approvedBy: string;
  corrections: Correction[];

  /* Guide / ressource */
  category: MediaCategory;
  icon: string;
  intro: string; // HTML
  blocks: EditorBlock[];

  /* Article / rapport */
  body: string; // HTML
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
    id: `p${Date.now()}`,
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
    process: [""],
    evidence: [],
    contact: { enabled: false, party: "", contactedAt: "", response: "" },
    sources: [],
    conclusion: "",
    verifiedBy: "",
    editedBy: "",
    approvedBy: "",
    corrections: [],
    category: "Vérifier",
    icon: "fact_check",
    intro: "",
    blocks: [emptyBlock()],
    body: "",
  };
}

/* ------------------------------------------------------------------ */
/* Statistiques de lecture                                             */
/* ------------------------------------------------------------------ */

function blockHtml(block: EditorBlock): string {
  return [block.title, block.paras, block.highlight, block.listIntro, ...block.listItems, block.after, ...block.subs.map(blockHtml)].join(" ");
}

export function wordCount(pub: Publication): number {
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
      { key: "claim", label: tr("editor.check.claim", "Affirmation vérifiée"), ok: filled(pub.claim), section: "affirmation" },
      { key: "context", label: tr("editor.check.context", "Contexte"), ok: filled(pub.context), section: "contexte" },
      { key: "process", label: tr("editor.check.process", "Démarche de vérification"), ok: pub.process.some((s) => s.trim()), section: "demarche" },
      { key: "sources", label: tr("editor.check.sources", "Au moins une source"), ok: pub.sources.some((s) => s.label.trim()), section: "sources" },
      { key: "conclusion", label: tr("editor.check.conclusion", "Conclusion"), ok: filled(pub.conclusion), section: "conclusion" },
      { key: "image", label: tr("editor.check.image", "Texte alternatif de l'image"), ok: imageOk, section: "image" },
      {
        key: "team",
        label: tr("editor.check.team", "Équipe (vérifié, édité, validé)"),
        ok: Boolean(pub.verifiedBy.trim() && pub.editedBy.trim() && pub.approvedBy.trim()),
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
        label: tr("editor.check.blocks", "Au moins une partie complète"),
        ok: pub.blocks.some((b) => b.title.trim() && (filled(b.paras) || b.listItems.some((i) => i.trim()))),
        section: "parties",
      },
    ];
  }

  return [
    ...common,
    { key: "body", label: tr("editor.check.body", "Corps de l'article"), ok: countWords(pub.body) >= 50, section: "corps" },
    { key: "image", label: tr("editor.check.image", "Texte alternatif de l'image"), ok: imageOk, section: "image" },
  ];
}

export const isReady = (pub: Publication, tr: Tr) => checklist(pub, tr).every((c) => c.ok);

/* ------------------------------------------------------------------ */
/* Conversion vers les structures du portail public                    */
/* (à utiliser côté API ou lors de l'export)                           */
/* ------------------------------------------------------------------ */

/** Découpe un HTML en paragraphes (contenu intérieur de chaque <p>). */
export function htmlToParagraphs(html: string): string[] {
  const matches = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => m[1].trim()).filter(Boolean);
  if (matches.length) return matches;
  const text = html.trim();
  return text ? [text] : [];
}

function toContentBlock(block: EditorBlock): ContentBlock {
  const items = block.listItems.map((i) => i.trim()).filter(Boolean);
  return {
    title: block.title,
    paras: htmlToParagraphs(block.paras),
    highlight: block.highlight.trim() || undefined,
    list: items.length ? { intro: block.listIntro.trim() || undefined, items } : undefined,
    after: htmlToParagraphs(block.after),
    subs: block.subs.length ? block.subs.map(toContentBlock) : undefined,
    cta: block.ctaLabel.trim() && block.ctaTo.trim() ? { label: block.ctaLabel.trim(), to: block.ctaTo.trim() } : undefined,
  };
}

export function toFactCheck(pub: Publication): FactCheck {
  return {
    slug: pub.slug || slugify(pub.title),
    lang: pub.lang,
    verdict: pub.verdict,
    thematique: pub.thematique,
    secondaryThematiques: pub.secondaryThematiques.length ? pub.secondaryThematiques : undefined,
    title: pub.title,
    excerpt: pub.summary,
    claim: pub.claim,
    context: pub.context,
    process: pub.process.filter((s) => s.trim()),
    evidence: pub.evidence.length ? pub.evidence : undefined,
    sources: pub.sources.filter((s) => s.label.trim()),
    originalPost: pub.originalPost.platform.trim() ? pub.originalPost : undefined,
    contact: pub.contact.enabled
      ? { party: pub.contact.party, contactedAt: pub.contact.contactedAt || undefined, response: pub.contact.response || undefined }
      : undefined,
    conclusion: pub.conclusion,
    image: pub.image.url || undefined,
    imageAlt: pub.image.alt,
    imageCaption: pub.image.caption || undefined,
    imageCredit: pub.image.credit || undefined,
    publishedAt: pub.publishedAt ?? pub.updatedAt,
    updatedAt: pub.publishedAt && pub.updatedAt !== pub.publishedAt ? pub.updatedAt : undefined,
    verifiedBy: pub.verifiedBy,
    editedBy: pub.editedBy,
    approvedBy: pub.approvedBy,
    corrections: pub.corrections.length ? pub.corrections : undefined,
  };
}

export function toMediaResource(pub: Publication): MediaResource {
  return {
    slug: pub.slug || slugify(pub.title),
    category: pub.category,
    title: pub.title,
    description: pub.summary,
    icon: pub.icon,
    intro: htmlToParagraphs(pub.intro),
    blocks: pub.blocks.map(toContentBlock),
  };
}
