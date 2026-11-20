import { useMemo } from "react";
import type { ContentBlock } from "../components/public/ContentPageLayout";
import { ROUTES } from "../constants/editorial";
import { useLanguage } from "../context/LanguageContext";
import type { Language } from "../i18n";
import type { Localized } from "../i18n/localized";
import { htmlToText } from "../utils/html";
import { COURSES_AR } from "./courses/ar";
import { COURSES_EN } from "./courses/en";
import { COURSES_FR } from "./courses/fr";
import type { CourseText, CourseTexts } from "./courses/types";
import {
  RESOURCE_TYPES,
  usePublishedPublication,
  usePublishedPublications,
  type PublicPublication,
  type PublicPublicationCard,
  type PublicResourceBlock,
} from "../services/publicPublications";

// Cours d'éducation aux médias et à l'information (cahier : rubrique EMI).
// Les intitulés suivent les sous-rubriques du cahier ; les textes (data/courses) sont des cours
// rédigés pour SaoCheck et à faire valider par l'équipe éditoriale avant publication.

export type MediaCategory = "comprendre" | "verifier" | "se-proteger";

export const MEDIA_CATEGORIES: MediaCategory[] = ["comprendre", "verifier", "se-proteger"];

export const MEDIA_CATEGORY_LABELS: Localized<Record<MediaCategory, string>> = {
  fr: { comprendre: "Comprendre", verifier: "Vérifier", "se-proteger": "Se protéger" },
  en: { comprendre: "Understand", verifier: "Verify", "se-proteger": "Stay safe" },
  ar: { comprendre: "الفهم", verifier: "التحقق", "se-proteger": "الحماية" },
};

/* Données communes à toutes les langues : adresse (slug), rubrique et icône Material Symbols. */
const RESOURCES = [
  { slug: "comprendre-la-desinformation", category: "comprendre", icon: "lightbulb" },
  { slug: "verifier-une-information", category: "verifier", icon: "fact_check" },
  { slug: "verifier-une-image", category: "verifier", icon: "image_search" },
  { slug: "verifier-une-video", category: "verifier", icon: "videocam" },
  { slug: "verifier-une-source", category: "verifier", icon: "travel_explore" },
  { slug: "ia-et-desinformation", category: "se-proteger", icon: "smart_toy" },
  { slug: "reconnaitre-une-manipulation", category: "comprendre", icon: "psychology_alt" },
  { slug: "securite-numerique", category: "se-proteger", icon: "shield" },
] as const satisfies readonly { slug: string; category: MediaCategory; icon: string }[];

export type ResourceSlug = (typeof RESOURCES)[number]["slug"];

export type MediaResource = CourseText & {
  slug: string; // les cours créés dans le tableau de bord ont leur propre adresse
  category: MediaCategory; // rubrique, utilisée pour les onglets de l'accueil
  icon: string;
  /** Présentation en texte riche (cours publiés depuis le tableau de bord). */
  introHtml?: string;
};

/* Textes des cours, par langue (data/courses) : rédaction en paragraphes, avec tableaux, photos, graphiques et vidéo. */
const TEXTS: Localized<CourseTexts> = { fr: COURSES_FR, en: COURSES_EN, ar: COURSES_AR };

export const resourcePath = (slug: string) => `${ROUTES.education}/${slug}`;

/** Guides dans la langue demandée, dans l'ordre d'affichage. */
export function getMediaResources(language: Language): MediaResource[] {
  return RESOURCES.map((resource) => ({ ...resource, ...TEXTS[language][resource.slug] }));
}

/* ------------------------------------------------------------------ */
/* Guides, cours et ressources publiés depuis le tableau de bord        */
/* ------------------------------------------------------------------ */

/** Texte de chaque paragraphe d'un HTML nettoyé par l'API (les guides affichent du texte simple). */
function paragraphs(html?: string): string[] {
  if (!html?.trim()) return [];
  const doc = new DOMParser().parseFromString(html, "text/html");
  const parts = Array.from(doc.body.children).map((element) => element.textContent?.trim() ?? "");
  const texts = parts.length ? parts : [doc.body.textContent?.trim() ?? ""];
  return texts.filter(Boolean);
}

function toBlock(block: PublicResourceBlock): ContentBlock {
  const items = (block.listItems ?? []).map((item) => item.trim()).filter(Boolean);
  return {
    title: block.title?.trim() ?? "",
    // Texte riche affiché tel quel (images, tableaux, graphiques, vidéos) ; paras sert au comptage des mots.
    html: block.paras?.trim() || undefined,
    afterHtml: block.after?.trim() || undefined,
    paras: paragraphs(block.paras),
    highlight: block.highlight?.trim() || undefined,
    list: items.length ? { intro: block.listIntro?.trim() || undefined, items } : undefined,
    after: paragraphs(block.after),
    subs: block.subs?.length ? block.subs.map(toBlock) : undefined,
    cta: block.ctaLabel?.trim() && block.ctaTo?.trim() ? { label: block.ctaLabel.trim(), to: block.ctaTo.trim() } : undefined,
  };
}

const asCategory = (value?: string | null): MediaCategory =>
  MEDIA_CATEGORIES.includes(value as MediaCategory) ? (value as MediaCategory) : "comprendre";

/** Carte ou fiche complète d'une publication → guide affichable par les pages Éducation. */
export function toMediaResource(publication: PublicPublicationCard | PublicPublication): MediaResource {
  const content = "content" in publication ? publication.content : undefined;
  const intro = content ? paragraphs(content.intro) : [];
  return {
    slug: publication.slug,
    category: asCategory(publication.category),
    icon: publication.icon || "menu_book",
    title: publication.title,
    description: publication.summary ?? "",
    intro: intro.length ? intro : publication.summary ? [publication.summary] : [],
    introHtml: content?.intro?.trim() || undefined,
    blocks: (content?.blocks ?? []).map(toBlock).filter((block) => block.title || block.paras?.length),
  };
}

/** Guides du site, puis ceux publiés depuis le tableau de bord (les plus récents d'abord). */
export function useMediaResources(): MediaResource[] {
  const { language } = useLanguage();
  const published = usePublishedPublications(RESOURCE_TYPES);
  return useMemo(() => {
    const own = getMediaResources(language);
    const known = new Set<string>(own.map((item) => item.slug));
    const fromTeam = (published.data ?? []).filter((item) => !known.has(item.slug)).map(toMediaResource);
    return [...own, ...fromTeam];
  }, [language, published.data]);
}

/** Un guide publié depuis le tableau de bord, avec son contenu complet. */
export function usePublishedGuide(slug: string | null) {
  const query = usePublishedPublication(slug);
  const resource = useMemo(
    () => (query.data && RESOURCE_TYPES.includes(query.data.type) ? toMediaResource(query.data) : undefined),
    [query.data],
  );
  return { resource, loading: Boolean(slug) && query.data === undefined && !query.error };
}

/** Texte d'un module : texte riche s'il existe, sinon paragraphes (comptage des mots). */
export function blockTexts(block: ContentBlock): string[] {
  const rich = block.html !== undefined || block.afterHtml !== undefined;
  return rich
    ? [block.title, htmlToText(block.html ?? ""), block.highlight ?? "", htmlToText(block.afterHtml ?? "")]
    : [block.title, ...(block.paras ?? []), block.highlight ?? "", ...(block.after ?? [])];
}

// Temps de lecture estimé (environ 200 mots par minute), au minimum 1 minute.
export function readingMinutes(resource: MediaResource): number {
  const texts: string[] = [...resource.intro];
  const walk = (blocks: ContentBlock[]) => {
    blocks.forEach((block) => {
      texts.push(...blockTexts(block));
      if (block.list) texts.push(block.list.intro ?? "", ...block.list.items);
      if (block.subs) walk(block.subs);
    });
  };
  walk(resource.blocks);
  const words = texts.join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
