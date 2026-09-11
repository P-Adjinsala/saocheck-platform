import fr from "./fr";
import en from "./en";
import ar from "./ar";

export const translations = {
  fr,
  en,
  ar,
} as const;

export type Language = keyof typeof translations;

export const LANGUAGE_STORAGE_KEY = "saocheck_language";

export const defaultLanguage: Language = "fr";

export function isLanguage(value: string | null): value is Language {
  return value === "fr" || value === "en" || value === "ar";
}

export function getBrowserLanguage(): Language {
  const browserLanguage = navigator.language.toLowerCase();

  if (browserLanguage.startsWith("ar")) {
    return "ar";
  }

  if (browserLanguage.startsWith("en")) {
    return "en";
  }

  return "fr";
}

export function getInitialLanguage(): Language {
  const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);

  if (isLanguage(savedLanguage)) {
    return savedLanguage;
  }

  return getBrowserLanguage();
}