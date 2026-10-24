/*
 * HTML produit par l'éditeur du tableau de bord (contexte et conclusion des vérifications, guides, articles).
 * L'API le nettoie avec une liste blanche de balises avant de l'enregistrer.
 */

/** Texte brut d'un HTML : résumés, données structurées, comptage de mots. */
export function htmlToText(html: string): string {
  return html
    .replace(/<(br|\/p|\/h[1-6]|\/li|\/blockquote)[^>]*>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&") // en dernier, pour ne pas décoder deux fois
    .replace(/\s+/g, " ")
    .trim();
}

export function countWords(html: string): number {
  const text = htmlToText(html);
  return text ? text.split(" ").length : 0;
}
