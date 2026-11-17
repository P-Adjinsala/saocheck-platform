import type { Language } from "../i18n";
import type { ActivitySlug } from "./activities";

/*
 * Témoignages des participants aux activités de SaoCheck (formations, sensibilisation, EMI…).
 *
 * Uniquement des témoignages réels, recueillis avec l'accord écrit de la personne (nom, fonction,
 * citation et photo). Tant que la liste est vide, la section invite les participants à partager
 * leur expérience.
 *
 * Exemple d'entrée :
 *   {
 *     name: "Prénom N.",
 *     role: "Journaliste, radio communautaire",
 *     quote: "Ce que la personne a dit, mot pour mot.",
 *     lang: "fr",
 *     activity: "formations",
 *     photo: importée depuis src/assets/temoignages/…,
 *   },
 */
export type Testimonial = {
  name: string;
  role: string;
  quote: string;
  /** Langue de la citation (elle n'est pas traduite). */
  lang: Language;
  activity?: ActivitySlug;
  photo?: string;
};

export const TESTIMONIALS: Testimonial[] = [];
