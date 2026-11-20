/*
 * HTML produit par l'éditeur du tableau de bord (contexte et conclusion des vérifications, guides, articles).
 * L'API le nettoie avec une liste blanche de balises avant de l'enregistrer.
 */

/** Texte brut d'un HTML : résumés, données structurées, comptage de mots. */
export function htmlToText(html: string): string {
  return html
    .replace(/<(br|\/p|\/h[1-6]|\/li|\/blockquote|\/t[hd]|\/figcaption|\/a)[^>]*>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    // Entités numériques : le nettoyeur de l'API écrit l'apostrophe « &#x27; » (hexadécimal).
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(Number(dec)))
    .replace(/&amp;/g, "&") // en dernier, pour ne pas décoder deux fois
    .replace(/\s+/g, " ")
    .trim();
}

export function countWords(html: string): number {
  const text = htmlToText(html);
  return text ? text.split(" ").length : 0;
}
