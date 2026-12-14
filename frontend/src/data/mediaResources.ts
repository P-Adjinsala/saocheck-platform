import { useMemo } from "react";
import type { ContentBlock } from "../components/public/ContentPageLayout";
import { ROUTES } from "../constants/editorial";
import { useLanguage } from "../context/LanguageContext";
import type { Language } from "../i18n";
import type { Localized } from "../i18n/localized";
import { ApiError } from "../services/api";
import { htmlToText } from "../utils/html";
import { photoAlt, photoFile } from "./activityPhotos";
import { COURSE_META, type MediaCategory } from "./courses/meta";
import { COURSES_AR } from "./courses/ar";
import { COURSES_EN } from "./courses/en";
import { COURSES_FR } from "./courses/fr";
import type { CourseText, CourseTexts } from "./courses/types";
import {
  RESOURCE_TYPES,
  usePublishedPublication,
  usePublishedPublications,
  type CourseExtras,
  type PublicAttachment,
  type PublicPublication,
  type PublicPublicationCard,
  type PublicResourceBlock,
} from "../services/publicPublications";

// Cours d'éducation aux médias et à l'information (cahier : rubrique EMI).
// Les cours d'exemple (data/courses) sont aussi enregistrés dans la base (migration 0007 de l'API) :
// l'équipe les modifie, les retire ou en ajoute depuis le tableau de bord.

export type { MediaCategory, ResourceSlug } from "./courses/meta";

export const MEDIA_CATEGORIES: MediaCategory[] = ["comprendre", "verifier", "se-proteger"];

export const MEDIA_CATEGORY_LABELS: Localized<Record<MediaCategory, string>> = {
  fr: { comprendre: "Comprendre", verifier: "Vérifier", "se-proteger": "Se protéger" },
  en: { comprendre: "Understand", verifier: "Verify", "se-proteger": "Stay safe" },
  ar: { comprendre: "الفهم", verifier: "التحقق", "se-proteger": "الحماية" },
};

export type MediaResource = CourseText & {
  slug: string; // les cours créés dans le tableau de bord ont leur propre adresse
  category: MediaCategory; // rubrique, utilisée pour les onglets de l'accueil
  icon: string;
  /** Présentation en texte riche (cours publiés depuis le tableau de bord). */
  introHtml?: string;
  /** Image à la une : celle choisie dans le tableau de bord, ou la photo du cours d'exemple. */
  image?: { url: string; alt: string };
  /** Carte de la liste publique : nombre de modules et de mots (la liste n'envoie pas le contenu). */
  moduleCount?: number;
  words?: number;
  /** Langue de la version enregistrée dans la base. */
  lang?: string;
  /** Documents à télécharger (PDF, Word) joints au cours dans le tableau de bord. */
  attachments?: PublicAttachment[];
  /** Parcours de formation : fiche pédagogique, objectifs, quiz, évaluation pratique, conclusion, guide du formateur. */
  course?: CourseExtras;
  /** Durée indicative de la fiche pédagogique (cartes du catalogue). */
  duration?: string;
};

/* Textes des cours, par langue (data/courses) : rédaction en paragraphes, avec tableaux, photos, graphiques et vidéo. */
const TEXTS: Localized<CourseTexts> = { fr: COURSES_FR, en: COURSES_EN, ar: COURSES_AR };

export const resourcePath = (slug: string) => `${ROUTES.education}/${slug}`;

/** Cours d'exemple dans la langue demandée, dans l'ordre d'affichage (textes du site). */
function getMediaResources(language: Language): MediaResource[] {
  return COURSE_META.map(({ photo, ...meta }) => ({
    ...meta,
    ...TEXTS[language][meta.slug],
    image: { url: photoFile(photo), alt: photoAlt(photo, language) },
  }));
}

/** Nombre de modules d'un cours (contenu complet, ou chiffre de la liste publique). */
export const moduleCount = (resource: MediaResource) => resource.blocks.length || resource.moduleCount || 0;

/* ------------------------------------------------------------------ */
/* Cours publiés depuis le tableau de bord                             */
/* ------------------------------------------------------------------ */

/** Texte de chaque paragraphe d'un HTML nettoyé par l'API (comptage des mots, texte de secours). */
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
    duration: block.duration?.trim() || undefined,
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

const imageOf = (publication: PublicPublicationCard) =>
  publication.image?.url ? { url: publication.image.url, alt: publication.image.alt ?? "" } : undefined;

/** Carte ou fiche complète d'une publication → cours affichable par les pages Éducation. */
function toMediaResource(publication: PublicPublicationCard | PublicPublication): MediaResource {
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
    image: imageOf(publication),
    moduleCount: publication.moduleCount,
    words: publication.words,
    lang: publication.lang,
    attachments: content?.attachments ?? [],
    course: content?.course ?? undefined,
    duration: content?.course?.sheet?.duration?.trim() || publication.duration?.trim() || undefined,
  };
}

/*
 * La base fait foi. Les textes du site (data/courses) s'affichent tout de suite, le temps que l'API réponde,
 * ou si elle est injoignable. Une fois la liste reçue :
 *  - un cours d'exemple retiré ou archivé dans le tableau de bord disparaît, dans toutes les langues ;
 *  - dans la langue de la version enregistrée (le français), c'est elle qui s'affiche, avec les corrections de l'équipe ;
 *  - dans les autres langues, la traduction du site s'affiche, avec l'image à la une choisie par l'équipe ;
 *  - les cours créés par l'équipe suivent, les plus récents d'abord.
 */
function mergeCourses(own: MediaResource[], cards: PublicPublicationCard[] | undefined, language: Language): MediaResource[] {
  if (!cards) return own;
  const bySlug = new Map(cards.map((card) => [card.slug, card]));
  const known = new Set(own.map((item) => item.slug));
  const examples = own.flatMap((item) => {
    const card = bySlug.get(item.slug);
    if (!card) return [];
    return card.lang === language ? [toMediaResource(card)] : [{ ...item, image: imageOf(card) ?? item.image }];
  });
  return [...examples, ...cards.filter((card) => !known.has(card.slug)).map(toMediaResource)];
}

/** Cours de l'espace EMI : exemples du site et cours publiés depuis le tableau de bord. */
export function useMediaResources(): MediaResource[] {
  const { language } = useLanguage();
  const published = usePublishedPublications(RESOURCE_TYPES);
  return useMemo(() => mergeCourses(getMediaResources(language), published.data, language), [language, published.data]);
}

/** Un cours avec son contenu complet : la version de la base, ou en attendant (ou en son absence) celle du site. */
export function useCourse(slug: string | undefined) {
  const { language } = useLanguage();
  const query = usePublishedPublication(slug ?? null);
  const own = useMemo(() => getMediaResources(language).find((item) => item.slug === slug), [language, slug]);
  return useMemo(() => {
    const fromApi = query.data && RESOURCE_TYPES.includes(query.data.type) ? toMediaResource(query.data) : undefined;
    const notFound = query.error instanceof ApiError && query.error.status === 404;
    let resource: MediaResource | undefined;
    // Traduction du site : l'image et les documents à télécharger restent ceux choisis par l'équipe.
    if (fromApi)
      resource = own && fromApi.lang !== language ? { ...own, image: fromApi.image ?? own.image, attachments: fromApi.attachments } : fromApi;
    // L'API n'a pas encore répondu, ou elle est injoignable : texte du site. Dans la langue de la base (le français),
    // on attend sa réponse plutôt que d'afficher brièvement l'ancienne version courte du cours.
    else if (!notFound && (query.error || language !== "fr")) resource = own;
    const loading = !resource && !notFound && !query.error && query.data === undefined && Boolean(slug);
    return { resource, loading };
  }, [query.data, query.error, own, language, slug]);
}

/** Texte d'un module : texte riche s'il existe, sinon paragraphes (comptage des mots). */
export function blockTexts(block: ContentBlock): string[] {
  const rich = block.html !== undefined || block.afterHtml !== undefined;
  return rich
    ? [block.title, htmlToText(block.html ?? ""), block.highlight ?? "", htmlToText(block.afterHtml ?? "")]
    : [block.title, ...(block.paras ?? []), block.highlight ?? "", ...(block.after ?? [])];
}

/** Durée affichée d'un cours : celle de sa fiche pédagogique (« 4 à 6 heures »), sinon le temps de lecture estimé. */
export function courseDuration(resource: MediaResource, readingLabel: (minutes: number) => string): string {
  return resource.duration || resource.course?.sheet?.duration?.trim() || readingLabel(readingMinutes(resource));
}

// Temps de lecture estimé (environ 200 mots par minute), au minimum 1 minute.
export function readingMinutes(resource: MediaResource): number {
  if (!resource.blocks.length && resource.words) return Math.max(1, Math.round(resource.words / 200));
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
