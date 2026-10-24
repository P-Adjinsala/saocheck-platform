export type Language = "fr" | "en" | "ar";
export const defaultLanguage: Language = "fr";
export const LANGUAGE_STORAGE_KEY = "saocheck_language";
export const isLanguage = (v: unknown): v is Language => v === "fr" || v === "en" || v === "ar";
export function getInitialLanguage(): Language { const v = localStorage.getItem(LANGUAGE_STORAGE_KEY); return isLanguage(v) ? v : defaultLanguage; }
export const translations: Record<Language, Record<string, unknown>> = { fr: {}, en: {}, ar: {} };
