import { richTextStyles } from "../richTextStyles";

/*
 * Texte mis en forme saisi dans l'éditeur du tableau de bord (contexte, conclusion, guides).
 *
 * Le HTML vient de l'API, qui le nettoie à l'enregistrement avec une liste blanche de balises
 * (titres, listes, citations, liens sûrs, images placées et légendées, tableaux) : il peut donc être inséré tel quel.
 * Les styles reprennent la typographie des pages du portail.
 */
// Mise en forme commune avec l'éditeur du tableau de bord (titres, citations, images placées, tableaux…).
const styles = richTextStyles;

/** Lettrine sur le premier paragraphe (rubrique « Le contexte »). */
const dropCap =
  "[&>p:first-child]:first-letter:float-left [&>p:first-child]:first-letter:mr-3 [&>p:first-child]:first-letter:font-display [&>p:first-child]:first-letter:text-6xl [&>p:first-child]:first-letter:font-extrabold [&>p:first-child]:first-letter:leading-[0.85] [&>p:first-child]:first-letter:text-brand-red";

export default function RichText({
  html,
  lang,
  className = "",
  withDropCap = false,
}: {
  html: string;
  lang?: string;
  className?: string;
  withDropCap?: boolean;
}) {
  return (
    <div
      lang={lang}
      className={`${styles} ${withDropCap ? dropCap : ""} ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
