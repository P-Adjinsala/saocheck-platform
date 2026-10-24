import { useCallback } from "react";
import { useLanguage } from "../context/LanguageContext";
import type { Language } from ".";

/*
 * Contenus multilingues du portail public.
 *
 * Deux mécanismes complémentaires :
 *  - le dictionnaire (t / useTr) pour les libellés courts partagés : menu, pied de page, tableau de bord ;
 *  - les modules de contenu typés (src/content/public) pour les textes éditoriaux des pages.
 *
 * Un module de contenu déclare sa version française, puis les versions anglaise et arabe
 * avec le même type : TypeScript signale à la compilation toute traduction manquante.
 */

/** Une valeur déclinée dans chacune des langues du site. */
export type Localized<T> = Record<Language, T>;

/**
 * Paramètres régionaux pour les dates et les nombres.
 * L'arabe garde les chiffres latins, comme la mise en page qui reste de gauche à droite.
 */
export const INTL_LOCALES: Record<Language, string> = {
  fr: "fr-FR",
  en: "en-GB",
  ar: "ar-u-nu-latn",
};

/** Renvoie la version du contenu correspondant à la langue choisie. */
export function useLocalized<T>(content: Localized<T>): T {
  const { language } = useLanguage();
  return content[language];
}

/** Formateur de dates longues (« 22 octobre 2026 », « 22 October 2026 »…) dans la langue choisie. */
export function useFormatDate(): (iso: string) => string {
  const { language } = useLanguage();
  return useCallback(
    (iso: string) => {
      const date = new Date(iso);
      if (Number.isNaN(date.getTime())) return iso;
      return new Intl.DateTimeFormat(INTL_LOCALES[language], { day: "numeric", month: "long", year: "numeric" }).format(date);
    },
    [language],
  );
}
