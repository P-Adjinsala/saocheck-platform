import { ROUTES } from "../constants/editorial";

// Activités de SaoCheck (cahier : « Nos activités »). Descriptions de catégories à valider.
// Les activités réelles se renseignent dans `items` de chaque catégorie.
export type ActivityItem = {
  title: string;
  summary: string;
  period?: string;
  partner?: string;
};

export type ActivityCategory = {
  slug: string;
  title: string;
  description: string;
  icon: string; // nom d'icône Material Symbols
  intro: string;
  items: ActivityItem[];
};

export const activityPath = (slug: string) => `${ROUTES.activites}/${slug}`;

export const activityCategories: ActivityCategory[] = [
  {
    slug: "formations",
    title: "Formations",
    description:
      "Ateliers et formations pour apprendre à vérifier les informations, les images et les sources.",
    icon: "school",
    intro:
      "Des formations pour apprendre à vérifier les informations, les images, les vidéos et les sources.",
    items: [],
  },
  {
    slug: "sensibilisation",
    title: "Sensibilisation",
    description:
      "Actions auprès du public et des organisations pour comprendre et repérer la désinformation.",
    icon: "groups",
    intro:
      "Des actions auprès du public et des organisations pour comprendre et repérer la désinformation.",
    items: [],
  },
  {
    slug: "campagnes",
    title: "Campagnes",
    description:
      "Campagnes d'information pour limiter la circulation des contenus trompeurs.",
    icon: "campaign",
    intro:
      "Des campagnes d'information pour limiter la circulation des contenus trompeurs.",
    items: [],
  },
  {
    slug: "projets",
    title: "Projets",
    description:
      "Projets menés avec des partenaires pour renforcer l'accès à une information de qualité.",
    icon: "folder_special",
    intro:
      "Des projets menés avec des partenaires pour renforcer l'accès à une information de qualité.",
    items: [
      {
        title:
          "Projet de jumelages entre initiatives francophones de lutte contre les désordres de l'information",
        summary:
          "SaoCheck a participé à ce projet soutenu par l'Organisation internationale de la Francophonie. Ce type de programme vise à renforcer les capacités des initiatives francophones travaillant sur la vérification des faits, l'éducation aux médias et à l'information, l'OSINT et la lutte contre les désordres informationnels.",
        partner: "Organisation internationale de la Francophonie (OIF)",
      },
    ],
  },
  {
    slug: "publications",
    title: "Publications",
    description:
      "Rapports, études, guides et autres documents produits par SaoCheck et ses partenaires.",
    icon: "menu_book",
    intro:
      "Rapports, études, guides et autres documents produits par SaoCheck et ses partenaires.",
    items: [],
  },
];

export function getActivityBySlug(slug?: string) {
  return activityCategories.find((category) => category.slug === slug);
}
