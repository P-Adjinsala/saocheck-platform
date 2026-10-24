import type { Localized } from "../i18n/localized";

// Moyens de contact (cahier, section 35). Seuls les champs renseignés sont affichés.
export type SocialPlatform = "facebook" | "x" | "linkedin" | "youtube" | "instagram" | "tiktok" | "whatsapp";

export type SocialLink = { platform: SocialPlatform; label: string; href: string };

export const contactInfo = {
  // Adresse postale, une ligne par entrée, dans chaque langue.
  address: {
    fr: ["Avenue Maldom Bada,", "N'Djamena, Tchad"],
    en: ["Avenue Maldom Bada,", "N'Djamena, Chad"],
    ar: ["شارع مالدوم بادا،", "إنجمينا، تشاد"],
  } as Localized<string[]>,
  email: "contact@wenaklabs.org",
  phone: "", // facultatif, ex. "+235 ..."
  whatsapp: "", // lien complet, ex. "https://wa.me/235..."
  newsletter: false, // true pour afficher le bandeau d'abonnement (nécessite POST /public/newsletter)
  mapEmbedUrl: "", // lien d'intégration OpenStreetMap ou Google Maps ; la carte du footer ne s'affiche que s'il est renseigné
  // LIENS FICTIFS À REMPLACER par les comptes officiels avant la mise en ligne.
  // Seuls les réseaux qui ont un lien (href) s'affichent ; laissez "" pour en masquer un.
  // Le cahier cite Facebook et X ; les autres sont facultatifs.
  socials: [
    { platform: "facebook", label: "Facebook", href: "https://www.facebook.com/saocheck.exemple" },
    { platform: "x", label: "X", href: "https://x.com/saocheck_exemple" },
    { platform: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/company/saocheck-exemple" },
    { platform: "youtube", label: "YouTube", href: "https://www.youtube.com/@saocheck-exemple" },
    { platform: "instagram", label: "Instagram", href: "https://www.instagram.com/saocheck.exemple" },
  ] as SocialLink[],
};

// Réseaux effectivement renseignés.
export const activeSocials: SocialLink[] = contactInfo.socials.filter((social) => social.href.trim() !== "");
