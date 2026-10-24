import { useCallback } from "react";
import { useLanguage } from "../../context/LanguageContext";

/**
 * Traduction avec repli : renvoie le texte français fourni
 * tant que la clé n'existe pas dans les fichiers de langue.
 */
export function useTr() {
  const { t } = useLanguage();
  return useCallback(
    (key: string, fallback: string) => {
      const value = t(key);
      return !value || value === key ? fallback : value;
    },
    [t],
  );
}
