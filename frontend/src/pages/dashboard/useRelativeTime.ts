import { useCallback } from "react";
import { useLanguage } from "../../context/LanguageContext";
import { INTL_LOCALES } from "../../i18n/localized";

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 3600],
  ["month", 30 * 24 * 3600],
  ["week", 7 * 24 * 3600],
  ["day", 24 * 3600],
  ["hour", 3600],
  ["minute", 60],
];

/** « il y a 5 min », « hier », « 2 hours ago »… dans la langue de l'interface. */
export function useRelativeTime(): (iso: string) => string {
  const { language } = useLanguage();
  return useCallback(
    (iso: string) => {
      const seconds = (new Date(iso).getTime() - Date.now()) / 1000;
      if (Number.isNaN(seconds)) return iso;
      const format = new Intl.RelativeTimeFormat(INTL_LOCALES[language], { numeric: "auto", style: "short" });
      for (const [unit, size] of UNITS) {
        if (Math.abs(seconds) >= size) return format.format(Math.round(seconds / size), unit);
      }
      return format.format(0, "minute");
    },
    [language],
  );
}

/** Nombre formaté dans la langue de l'interface (chiffres latins). */
export function useNumberFormat(): (value: number, options?: Intl.NumberFormatOptions) => string {
  const { language } = useLanguage();
  return useCallback(
    (value: number, options?: Intl.NumberFormatOptions) => new Intl.NumberFormat(INTL_LOCALES[language], options).format(value),
    [language],
  );
}
