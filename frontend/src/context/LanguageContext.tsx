import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  defaultLanguage,
  getInitialLanguage,
  isLanguage,
  LANGUAGE_STORAGE_KEY,
  type Language,
} from "../i18n";
import { dashboardTranslations } from "../i18n/dashboard";

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (path: string) => string;
}

const LanguageContext = createContext<
  LanguageContextValue | undefined
>(undefined);

function getNestedTranslation(
  object: unknown,
  path: string,
): string {
  const parts = path.split(".");

  let current: unknown = object;

  for (const part of parts) {
    if (
      typeof current !== "object" ||
      current === null ||
      !(part in current)
    ) {
      return path;
    }

    current = (current as Record<string, unknown>)[part];
  }

  return typeof current === "string" ? current : path;
}

export function LanguageProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      return getInitialLanguage();
    } catch {
      return defaultLanguage;
    }
  });

  const setLanguage = useCallback((nextLanguage: Language) => {
    if (!isLanguage(nextLanguage)) {
      return;
    }

    setLanguageState(nextLanguage);
    localStorage.setItem(
      LANGUAGE_STORAGE_KEY,
      nextLanguage,
    );
  }, []);

  const t = useCallback(
    (path: string): string => {
      // 1. Traductions du tableau de bord dans la langue choisie (src/i18n/dashboard.ts).
      const dashboard =
        dashboardTranslations[language as keyof typeof dashboardTranslations];
      const fromDashboard = getNestedTranslation(dashboard, path);
      if (fromDashboard !== path) {
        return fromDashboard;
      }

      // 2. Repli sur le français plutôt que d'afficher la clé brute.
      return getNestedTranslation(dashboardTranslations.fr, path);
    },
    [language],
  );

  useEffect(() => {
    document.documentElement.lang = language;

    /*
     * IMPORTANT :
     * SaoCheck.AI conserve toujours la même disposition
     * visuelle, y compris lorsque l'arabe est sélectionné.
     *
     * Nous ne définissons volontairement PAS :
     * document.documentElement.dir = "rtl";
     */
    document.documentElement.dir = "ltr";

    localStorage.setItem(
      LANGUAGE_STORAGE_KEY,
      language,
    );
  }, [language]);

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      t,
    }),
    [language, setLanguage, t],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error(
      "useLanguage doit être utilisé à l'intérieur de LanguageProvider.",
    );
  }

  return context;
}