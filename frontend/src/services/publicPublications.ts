import { api } from "./api";
import { useApiQuery } from "./useApiQuery";

/*
 * Publications du tableau de bord affichées sur le portail public.
 * L'API ne renvoie que celles qui sont publiées ; leur HTML est déjà nettoyé à l'enregistrement.
 *  - articles et rapports : « Nos activités » → Publications ;
 *  - cours : « Éducation aux médias » (EMI).
 */

export type PublicPublicationType = "article" | "rapport" | "cours";

export interface PublicPublicationCard {
  slug: string;
  type: PublicPublicationType;
  lang: string;
  title: string;
  summary?: string | null;
  category?: string | null;
  icon?: string | null;
  image?: { url?: string; alt?: string; caption?: string; credit?: string } | null;
  publishedAt: string;
  /** Cours : nombre de modules et de mots (cartes du catalogue). */
  moduleCount?: number;
  words?: number;
  /** Cours : durée indicative de la fiche pédagogique (« 4 à 6 heures »). */
  duration?: string;
}

export interface PublicResourceBlock {
  title?: string;
  /** Durée indicative d'un module de parcours (« 45 à 60 minutes »). */
  duration?: string;
  paras?: string;
  highlight?: string;
  listIntro?: string;
  listItems?: string[];
  after?: string;
  ctaLabel?: string;
  ctaTo?: string;
  subs?: PublicResourceBlock[];
}

/** Document téléchargeable d'un rapport ou d'un cours EMI. */
export interface PublicAttachment {
  url: string;
  name: string;
  size: number;
  format: "pdf" | "docx";
}

/** Question du quiz final d'un cours : `answer` est l'indice de la bonne proposition. */
export interface QuizQuestion {
  question: string;
  options: string[];
  answer: number;
  explanation?: string;
}

/** Cours EMI au format « parcours de formation » (fiche pédagogique, évaluation, guide du formateur). */
export interface CourseExtras {
  sheet?: { domain?: string; level?: string; duration?: string; modality?: string; audience?: string; competence?: string };
  objectives?: string[];
  quiz?: QuizQuestion[];
  passScore?: number;
  practical?: string;
  conclusion?: string;
  trainerGuide?: string;
}

export interface PublicPublication extends PublicPublicationCard {
  thematique?: string | null;
  content: { body?: string; intro?: string; blocks?: PublicResourceBlock[]; attachments?: PublicAttachment[]; course?: CourseExtras | null };
  authorName?: string | null;
  updatedAt: string;
}

export const ARTICLE_TYPES: PublicPublicationType[] = ["article", "rapport"];
export const RESOURCE_TYPES: PublicPublicationType[] = ["cours"];

/** Clés de cache commençant par « public: » : vidées quand l'équipe publie ou modifie un contenu. */
const KEY = "public:publications";

const publicPublicationsApi = {
  list: (type: PublicPublicationType, signal?: AbortSignal) =>
    api.get<PublicPublicationCard[]>("/public/publications", { query: { type, limit: 100 }, signal }),
  get: (slug: string, signal?: AbortSignal) =>
    api.get<PublicPublication>(`/public/publications/${encodeURIComponent(slug)}`, { signal }),
};

/** Publications publiées des types demandés, les plus récentes d'abord. */
export function usePublishedPublications(types: PublicPublicationType[], enabled = true) {
  return useApiQuery(enabled ? `${KEY}:${types.join(",")}` : null, async (signal) => {
    const pages = await Promise.all(types.map((type) => publicPublicationsApi.list(type, signal)));
    return pages.flat().sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  });
}

/** Une publication publiée, par son adresse ; `null` suspend la lecture. */
export function usePublishedPublication(slug: string | null) {
  return useApiQuery(slug ? `${KEY}:slug:${slug}` : null, (signal) => publicPublicationsApi.get(slug as string, signal));
}
