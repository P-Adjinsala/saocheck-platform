import type { MediaCategory } from "../../data/mediaResources";

// Dégradé des visuels de guides, aux couleurs du design system, selon la rubrique.
export const MEDIA_TONE: Record<MediaCategory, string> = {
  comprendre: "from-brand-red to-red-900",
  verifier: "from-gray-700 to-gray-900",
  "se-proteger": "from-red-800 to-gray-900",
};
