import type { ContentBlock } from "../../components/public/ContentPageLayout";
import type { ResourceSlug } from "../mediaResources";

/** Texte d'un cours d'exemple : présentation en paragraphes, puis un module par bloc (texte riche dans `html`). */
export type CourseText = {
  title: string;
  description: string; // courte description pour les cartes
  intro: string[];
  blocks: ContentBlock[];
};

/** TypeScript exige chaque cours dans chaque langue. */
export type CourseTexts = Record<ResourceSlug, CourseText>;
