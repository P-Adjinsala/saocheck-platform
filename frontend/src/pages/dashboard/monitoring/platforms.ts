/*
 * Plateformes suivies par la veille : pictogramme, couleur des graphiques et nom affiché.
 * Les clés sont celles enregistrées par l'API (sources, affirmations) ; une plateforme inconnue
 * garde un pictogramme neutre et son nom tel quel.
 */

/**
 * brand : couleurs et pictogramme d'origine de la plateforme (pages Sources) ;
 * color / dot : couleurs des graphiques de la veille, dans la charte SaoCheck.
 */
export type PlatformBrand = { background: string; color: string; icon: string; solid: string };
export type PlatformMeta = { icon: string; color: string; dot: string; label: string; brand: PlatformBrand };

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
  facebook: { icon: "fa-brands fa-facebook-f", color: "#450a0a", dot: "bg-red-950", label: "Facebook" },
  whatsapp: { icon: "fa-brands fa-whatsapp", color: "#991b1b", dot: "bg-red-800", label: "WhatsApp" },
  twitter: { icon: "fa-brands fa-x-twitter", color: "#af101a", dot: "bg-brand-red", label: "X (Twitter)" },
  x: { icon: "fa-brands fa-x-twitter", color: "#af101a", dot: "bg-brand-red", label: "X (Twitter)" },
  telegram: { icon: "fa-brands fa-telegram", color: "#f87171", dot: "bg-red-400", label: "Telegram" },
  tiktok: { icon: "fa-brands fa-tiktok", color: "#7f1d1d", dot: "bg-red-900", label: "TikTok" },
  youtube: { icon: "fa-brands fa-youtube", color: "#dc2626", dot: "bg-red-600", label: "YouTube" },
  instagram: { icon: "fa-brands fa-instagram", color: "#fca5a5", dot: "bg-red-300", label: "Instagram" },
  rss: { icon: "fa-solid fa-rss", color: "#d1d5db", dot: "bg-gray-300", label: "Presse (RSS)" },
  website: { icon: "fa-solid fa-globe", color: "#9ca3af", dot: "bg-gray-400", label: "Site web" },
  "site-web": { icon: "fa-solid fa-globe", color: "#9ca3af", dot: "bg-gray-400", label: "Site web" },
  radio: { icon: "fa-solid fa-radio", color: "#6b7280", dot: "bg-gray-500", label: "Radio" },
  tv: { icon: "fa-solid fa-tv", color: "#4b5563", dot: "bg-gray-600", label: "Télévision" },
};

const FALLBACK: Omit<PlatformMeta, "label" | "brand"> = { icon: "fa-solid fa-satellite-dish", color: "#e5e7eb", dot: "bg-gray-200" };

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
