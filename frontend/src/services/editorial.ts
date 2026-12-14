import type { Evidence, OriginalPost, Source } from "../types/factCheck";
import { api } from "./api";
import { refreshTeamData } from "./team";

/*
 * Contenus éditoriaux du tableau de bord.
 *
 * - Fact-checks (/fact-checks) : brouillon → publié (publication directe, sans validation),
 *   avec retrait éventuel ; noms en snake_case.
 * - Autres publications (/publications) : guides, cours, ressources, articles et rapports,
 *   brouillon → publié → archivé (publication directe) ; noms en camelCase.
 */

// ---------------------------------------------------------------------------
// Fact-checks
// ---------------------------------------------------------------------------

/** « edition » et « chief_review » : étapes de l'ancien circuit de validation, gardées pour l'historique. */
export type FactCheckStatus = "draft" | "edition" | "chief_review" | "published" | "unpublished";
/** Publication directe : plus d'envoi en édition ni de validation par le rédacteur en chef. */
export type FactCheckAction = "publish" | "unpublish" | "republish";

type Person = { id: string; full_name: string };
export type Credits = { verifiedBy?: string | null; editedBy?: string | null; approvedBy?: string | null };

export type FactCheckSummary = {
  id: string;
  slug: string;
  lang: "fr" | "en";
  status: FactCheckStatus;
  verdict: string | null;
  thematique: string | null;
  title: string;
  excerpt: string | null;
  image_url: string | null;
  author: Person | null;
  credits: Credits | null;
  views: number;
  word_count: number;
  published_at: string | null;
  updated_at: string;
  /** Éléments obligatoires encore absents (vide quand l'article peut être publié). */
  missing_for_publication?: string[];
};

export type FactCheckCorrection = {
  id: string;
  kind: "correction" | "mise-a-jour";
  reason: string;
  text: string;
  created_at: string;
};

export type FactCheckRecord = Omit<FactCheckSummary, "word_count"> & {
  translation_of_id: string | null;
  claim_id: string | null;
  secondary_thematiques: string[];
  keywords: string[];
  seo_title: string | null;
  meta_description: string | null;
  claim_statement: string | null;
  context: string | null;
  process: string[];
  evidence: Evidence[];
  sources: Source[];
  original_post: OriginalPost | null;
  contact: { party: string; contactedAt?: string; response?: string } | null;
  conclusion: string | null;
  image_alt: string | null;
  image_caption: string | null;
  image_credit: string | null;
  editor: Person | null;
  approver: Person | null;
  content_updated_at: string | null;
  created_at: string;
  corrections: FactCheckCorrection[];
  missing_for_publication: string[];
};

/** Champs envoyés à l'API (création ou modification). */
export type FactCheckInput = {
  slug?: string;
  lang?: "fr" | "en";
  verdict?: string | null;
  thematique?: string | null;
  secondary_thematiques?: string[];
  title?: string;
  excerpt?: string | null;
  claim_statement?: string | null;
  context?: string | null;
  process?: string[];
  evidence?: Evidence[];
  sources?: Source[];
  original_post?: OriginalPost | null;
  contact?: FactCheckRecord["contact"];
  conclusion?: string | null;
  image_url?: string | null;
  image_alt?: string | null;
  image_caption?: string | null;
  image_credit?: string | null;
  credits?: Credits | null;
  /** Obligatoire pour modifier un article déjà publié (correction ou mise à jour affichée aux lecteurs). */
  change?: { kind: "correction" | "mise-a-jour"; reason: string; text: string };
};

async function changed<T>(request: Promise<T>): Promise<T> {
  const result = await request;
  refreshTeamData();
  return result;
}

export const factChecksApi = {
  list: (query: { limit?: number; status?: FactCheckStatus; mine?: boolean; q?: string } = {}) =>
    api.get<{ items: FactCheckSummary[]; total: number }>("/fact-checks", { query: { limit: 100, ...query } }),
  get: (id: string) => api.get<FactCheckRecord>(`/fact-checks/${id}`),
  create: (input: FactCheckInput & { title: string }) => changed(api.post<FactCheckRecord>("/fact-checks", input)),
  update: (id: string, input: FactCheckInput) => changed(api.patch<FactCheckRecord>(`/fact-checks/${id}`, input)),
  transition: (id: string, action: FactCheckAction, note?: string) =>
    changed(api.post<FactCheckRecord>(`/fact-checks/${id}/transitions`, { action, note: note || undefined })),
  remove: (id: string) => changed(api.delete(`/fact-checks/${id}`)),
};

// ---------------------------------------------------------------------------
// Guides, cours, ressources, articles et rapports
// ---------------------------------------------------------------------------

export type PublicationType = "cours" | "article" | "rapport";
export type PublicationStatus = "draft" | "published" | "archived";

/** Document téléchargeable joint à un rapport ou à un cours EMI (POST /media/documents). */
export type Attachment = { url: string; name: string; size: number; format: "pdf" | "docx" };

/** Envoie un document PDF ou Word (.docx) ; l'API vérifie son contenu réel. */
export const uploadDocument = (file: File) => {
  const data = new FormData();
  data.append("file", file);
  return api.post<Attachment>("/media/documents", data);
};

/** Parcours de formation d'un cours EMI (même forme que CourseExtras de l'API, en camelCase). */
export type CourseExtrasData = {
  sheet: { domain: string; level: string; duration: string; modality: string; audience: string; competence: string };
  objectives: string[];
  quiz: { question: string; options: string[]; answer: number; explanation: string }[];
  passScore: number;
  practical: string;
  conclusion: string;
  trainerGuide: string;
};

export type EditorBlockData = {
  title: string;
  /** Durée indicative d'un module de parcours (« 45 à 60 minutes »). */
  duration?: string;
  paras: string;
  highlight: string;
  listIntro: string;
  listItems: string[];
  after: string;
  ctaLabel: string;
  ctaTo: string;
  subs: EditorBlockData[];
};

export type PublicationRecord = {
  id: string;
  type: PublicationType;
  status: PublicationStatus;
  lang: "fr" | "en";
  slug: string;
  title: string;
  summary: string | null;
  thematique: string | null;
  secondaryThematiques: string[];
  category: "comprendre" | "verifier" | "se-proteger" | null;
  icon: string | null;
  image: { url: string; alt: string; caption: string; credit: string } | null;
  content: { intro?: string; blocks?: EditorBlockData[]; body?: string; attachments?: Attachment[]; course?: CourseExtrasData | null };
  authorId: string | null;
  authorName: string | null;
  views: number;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  missingForPublication: string[];
};

export type PublicationInput = Partial<
  Pick<PublicationRecord, "slug" | "lang" | "title" | "summary" | "thematique" | "secondaryThematiques" | "category" | "icon" | "image" | "content" | "authorName">
> & { type?: PublicationType };

export const publicationsApi = {
  list: (query: { limit?: number; type?: PublicationType; status?: PublicationStatus; q?: string } = {}) =>
    api.get<{ items: PublicationRecord[]; total: number }>("/publications", { query: { limit: 100, ...query } }),
  get: (id: string) => api.get<PublicationRecord>(`/publications/${id}`),
  create: (input: PublicationInput & { type: PublicationType; title: string }) =>
    changed(api.post<PublicationRecord>("/publications", input)),
  update: (id: string, input: PublicationInput) => changed(api.patch<PublicationRecord>(`/publications/${id}`, input)),
  setStatus: (id: string, status: PublicationStatus) =>
    changed(api.post<PublicationRecord>(`/publications/${id}/status`, { status })),
  remove: (id: string) => changed(api.delete(`/publications/${id}`)),
};
