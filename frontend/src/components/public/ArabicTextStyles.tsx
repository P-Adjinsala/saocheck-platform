/**
 * Lecture correcte de l'arabe sans changer la mise en page.
 *
 * Le site garde volontairement la même disposition de gauche à droite dans toutes les langues
 * (voir LanguageContext) : l'en-tête, les grilles et les colonnes ne sont pas inversées.
 * Seuls les blocs de texte arabe s'écrivent de droite à gauche, pour que la ponctuation et les mots
 * latins (SaoCheck, WenakLabs) se placent correctement. Un contenu marqué dans une autre langue
 * (ex. un fact-check publié en français, lang="fr") garde son sens de lecture.
 */
const CSS = `
:where(p, h1, h2, h3, h4, h5, h6, dt, dd, li, label, legend, figcaption, blockquote, input, textarea, select):lang(ar) {
  direction: rtl;
}
:where(span, a, button):lang(ar) {
  unicode-bidi: plaintext;
}
/* Un contenu dans une autre langue (lang="fr"…) reprend la lecture de gauche à droite, même dans un bloc arabe. */
[lang]:not(:lang(ar)) {
  direction: ltr;
}
/* Le filet décoratif placé sous un titre suit l'alignement du titre. */
:where(h1, h2, h3):lang(ar) + span[aria-hidden="true"] {
  margin-left: auto;
}
`;

export default function ArabicTextStyles() {
  return <style>{CSS}</style>;
}
