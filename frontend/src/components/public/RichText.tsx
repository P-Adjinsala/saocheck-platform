/*
 * Texte mis en forme saisi dans l'éditeur du tableau de bord (contexte, conclusion, guides).
 *
 * Le HTML vient de l'API, qui le nettoie à l'enregistrement avec une liste blanche de balises
 * (p, strong, em, listes, citations, liens sûrs) : il peut donc être inséré tel quel.
 * Les styles reprennent la typographie des pages du portail.
 */
const styles = [
  "[&_p]:mb-4 [&_p:last-child]:mb-0",
  "[&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold",
  "[&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:font-display [&_h3]:text-lg [&_h3]:font-bold",
  "[&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:mb-1",
  "[&_blockquote]:my-4 [&_blockquote]:border-l-4 [&_blockquote]:border-gray-300 [&_blockquote]:pl-4 [&_blockquote]:italic",
  "[&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-2",
].join(" ");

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
