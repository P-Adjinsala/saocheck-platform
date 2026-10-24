import { useEffect } from "react";

const SITE_NAME = "SaoCheck";

/**
 * Titre de l'onglet du navigateur pour la page courante : « Titre | SaoCheck ».
 * Le titre précédent est rétabli quand la page est quittée.
 */
export default function usePageTitle(title?: string) {
  useEffect(() => {
    if (!title) return;
    const previous = document.title;
    document.title = `${title} | ${SITE_NAME}`;
    return () => {
      document.title = previous;
    };
  }, [title]);
}
