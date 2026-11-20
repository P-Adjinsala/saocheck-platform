/*
 * Cours d'exemple de l'espace EMI : adresse (slug), rubrique, icône (Material Symbols) et photo à la une
 * (src/assets/activites). Les mêmes cours sont importés dans la base par l'API (migration 0007),
 * à partir du fichier généré par scripts/export-emi-courses.mjs : l'équipe les modifie depuis le tableau de bord.
 */

export type MediaCategory = "comprendre" | "verifier" | "se-proteger";

export const COURSE_META = [
  { slug: "comprendre-la-desinformation", category: "comprendre", icon: "lightbulb", photo: "emi-eleves" },
  { slug: "verifier-une-information", category: "verifier", icon: "fact_check", photo: "formation-participants-5" },
  { slug: "verifier-une-image", category: "verifier", icon: "image_search", photo: "projet-jumelage-oif" },
  { slug: "verifier-une-video", category: "verifier", icon: "videocam", photo: "formation-intervention" },
  { slug: "verifier-une-source", category: "verifier", icon: "travel_explore", photo: "formation-participants-4" },
  { slug: "ia-et-desinformation", category: "se-proteger", icon: "smart_toy", photo: "formation-participants-2" },
  { slug: "reconnaitre-une-manipulation", category: "comprendre", icon: "psychology_alt", photo: "sensibilisation-lycee-micro" },
  { slug: "securite-numerique", category: "se-proteger", icon: "shield", photo: "formation-participants-sourire" },
] as const satisfies readonly { slug: string; category: MediaCategory; icon: string; photo: string }[];

export type ResourceSlug = (typeof COURSE_META)[number]["slug"];
