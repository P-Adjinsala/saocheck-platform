/*
 * Plateformes suivies par la veille : pictogramme, couleurs d'origine et nom affiché.
 * Les clés sont celles enregistrées par l'API (sources, affirmations) ; une plateforme inconnue
 * garde un pictogramme neutre et son nom tel quel.
 */

/** brand : couleurs et pictogramme d'origine de la plateforme (pages Sources et graphiques de la veille). */
export type PlatformBrand = { background: string; color: string; icon: string; solid: string };
export type PlatformMeta = { icon: string; label: string; brand: PlatformBrand };

/** Couleurs officielles des plateformes (logos d'origine). `solid` : teinte unie pour les graphiques. */
const BRANDS: Record<string, PlatformBrand> = {
  facebook: { background: "#0866FF", color: "#ffffff", icon: "fa-brands fa-facebook-f", solid: "#0866FF" },
  whatsapp: { background: "#25D366", color: "#ffffff", icon: "fa-brands fa-whatsapp", solid: "#25D366" },
  twitter: { background: "#000000", color: "#ffffff", icon: "fa-brands fa-x-twitter", solid: "#000000" },
  x: { background: "#000000", color: "#ffffff", icon: "fa-brands fa-x-twitter", solid: "#000000" },
  telegram: { background: "#2AABEE", color: "#ffffff", icon: "fa-solid fa-paper-plane", solid: "#2AABEE" },
  tiktok: { background: "#000000", color: "#ffffff", icon: "fa-brands fa-tiktok", solid: "#000000" },
  youtube: { background: "#FF0000", color: "#ffffff", icon: "fa-brands fa-youtube", solid: "#FF0000" },
  instagram: {
    background: "linear-gradient(45deg, #FEDA75, #FA7E1E 25%, #D62976 50%, #962FBF 75%, #4F5BD5)",
    color: "#ffffff",
    icon: "fa-brands fa-instagram",
    solid: "#D62976",
  },
  rss: { background: "#F78422", color: "#ffffff", icon: "fa-solid fa-rss", solid: "#F78422" },
};
const NEUTRAL_BRAND = (icon: string): PlatformBrand => ({ background: "#e5e7eb", color: "#374151", icon, solid: "#9ca3af" });

const META: Record<string, Omit<PlatformMeta, "brand">> = {
  facebook: { icon: "fa-brands fa-facebook-f", label: "Facebook" },
  whatsapp: { icon: "fa-brands fa-whatsapp", label: "WhatsApp" },
  twitter: { icon: "fa-brands fa-x-twitter", label: "X (Twitter)" },
  x: { icon: "fa-brands fa-x-twitter", label: "X (Twitter)" },
  telegram: { icon: "fa-brands fa-telegram", label: "Telegram" },
  tiktok: { icon: "fa-brands fa-tiktok", label: "TikTok" },
  youtube: { icon: "fa-brands fa-youtube", label: "YouTube" },
  instagram: { icon: "fa-brands fa-instagram", label: "Instagram" },
  rss: { icon: "fa-solid fa-rss", label: "Presse (RSS)" },
  website: { icon: "fa-solid fa-globe", label: "Site web" },
  "site-web": { icon: "fa-solid fa-globe", label: "Site web" },
  radio: { icon: "fa-solid fa-radio", label: "Radio" },
  tv: { icon: "fa-solid fa-tv", label: "Télévision" },
};

const FALLBACK: Omit<PlatformMeta, "label" | "brand"> = { icon: "fa-solid fa-satellite-dish" };

/** Plateformes proposées dans les filtres de la veille. */
export const PLATFORM_FILTERS = ["facebook", "whatsapp", "twitter", "telegram", "tiktok", "youtube", "rss", "website"];

export function platformMeta(platform: string | null | undefined, otherLabel = "Autre"): PlatformMeta {
  const key = (platform ?? "").toLowerCase();
  const meta = META[key] ?? { ...FALLBACK, label: key && key !== "other" && key !== "autre" ? platform! : otherLabel };
  return { ...meta, brand: BRANDS[key] ?? NEUTRAL_BRAND(meta.icon) };
}

/** Style d'une pastille aux couleurs d'origine de la plateforme. */
export function brandStyle(platform: string | null | undefined): { icon: string; style: { background: string; color: string } } {
  const { brand } = platformMeta(platform);
  return { icon: brand.icon, style: { background: brand.background, color: brand.color } };
}
