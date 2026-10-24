import { useMemo } from "react";
import { ROUTES } from "../constants/editorial";
import { useLanguage } from "../context/LanguageContext";
import type { Language } from "../i18n";
import type { Localized } from "../i18n/localized";

// Activités de SaoCheck (cahier : « Nos activités »). Descriptions de catégories à valider.
// Les activités réelles se renseignent dans `items` de chaque catégorie, dans chaque langue.

export type ActivityItem = {
  title: string;
  summary: string;
  period?: string;
  partner?: string;
};

export type ActivityCategory = {
  slug: ActivitySlug;
  title: string;
  description: string;
  icon: string; // nom d'icône Material Symbols
  intro: string;
  items: ActivityItem[];
};

/* Données communes à toutes les langues : l'adresse (slug) et l'icône. */
const CATEGORIES = [
  { slug: "formations", icon: "school" },
  { slug: "sensibilisation", icon: "groups" },
  { slug: "campagnes", icon: "campaign" },
  { slug: "projets", icon: "folder_special" },
  { slug: "publications", icon: "menu_book" },
] as const;

export type ActivitySlug = (typeof CATEGORIES)[number]["slug"];

type ActivityText = Omit<ActivityCategory, "slug" | "icon">;

/* Textes de chaque catégorie, par langue. TypeScript exige les cinq catégories dans chaque langue. */
const TEXTS: Localized<Record<ActivitySlug, ActivityText>> = {
  fr: {
    formations: {
      title: "Formations",
      description: "Ateliers et formations pour apprendre à vérifier les informations, les images et les sources.",
      intro: "Des formations pour apprendre à vérifier les informations, les images, les vidéos et les sources.",
      items: [],
    },
    sensibilisation: {
      title: "Sensibilisation",
      description: "Actions auprès du public et des organisations pour comprendre et repérer la désinformation.",
      intro: "Des actions auprès du public et des organisations pour comprendre et repérer la désinformation.",
      items: [],
    },
    campagnes: {
      title: "Campagnes",
      description: "Campagnes d'information pour limiter la circulation des contenus trompeurs.",
      intro: "Des campagnes d'information pour limiter la circulation des contenus trompeurs.",
      items: [],
    },
    projets: {
      title: "Projets",
      description: "Projets menés avec des partenaires pour renforcer l'accès à une information de qualité.",
      intro: "Des projets menés avec des partenaires pour renforcer l'accès à une information de qualité.",
      items: [
        {
          title: "Projet de jumelages entre initiatives francophones de lutte contre les désordres de l'information",
          summary:
            "SaoCheck a participé à ce projet soutenu par l'Organisation internationale de la Francophonie. Ce type de programme vise à renforcer les capacités des initiatives francophones travaillant sur la vérification des faits, l'éducation aux médias et à l'information, l'OSINT et la lutte contre les désordres informationnels.",
          partner: "Organisation internationale de la Francophonie (OIF)",
        },
      ],
    },
    publications: {
      title: "Publications",
      description: "Rapports, études, guides et autres documents produits par SaoCheck et ses partenaires.",
      intro: "Rapports, études, guides et autres documents produits par SaoCheck et ses partenaires.",
      items: [],
    },
  },

  en: {
    formations: {
      title: "Training",
      description: "Workshops and training courses to learn how to verify information, images and sources.",
      intro: "Training courses to learn how to verify information, images, videos and sources.",
      items: [],
    },
    sensibilisation: {
      title: "Awareness",
      description: "Outreach to the public and to organisations to understand and spot disinformation.",
      intro: "Outreach to the public and to organisations to understand and spot disinformation.",
      items: [],
    },
    campagnes: {
      title: "Campaigns",
      description: "Information campaigns to limit the spread of misleading content.",
      intro: "Information campaigns to limit the spread of misleading content.",
      items: [],
    },
    projets: {
      title: "Projects",
      description: "Projects carried out with partners to improve access to quality information.",
      intro: "Projects carried out with partners to improve access to quality information.",
      items: [
        {
          title: "Twinning project between French-speaking initiatives fighting information disorder",
          summary:
            "SaoCheck took part in this project supported by the International Organisation of La Francophonie. Programmes of this kind aim to strengthen the capacity of French-speaking initiatives working on fact-checking, media and information literacy, OSINT and the fight against information disorder.",
          partner: "International Organisation of La Francophonie (OIF)",
        },
      ],
    },
    publications: {
      title: "Publications",
      description: "Reports, studies, guides and other documents produced by SaoCheck and its partners.",
      intro: "Reports, studies, guides and other documents produced by SaoCheck and its partners.",
      items: [],
    },
  },

  ar: {
    formations: {
      title: "التدريب",
      description: "ورش عمل ودورات تدريبية لتعلّم التحقق من المعلومات والصور والمصادر.",
      intro: "دورات تدريبية لتعلّم التحقق من المعلومات والصور ومقاطع الفيديو والمصادر.",
      items: [],
    },
    sensibilisation: {
      title: "التوعية",
      description: "أنشطة موجّهة إلى الجمهور والمنظمات لفهم التضليل الإعلامي ورصده.",
      intro: "أنشطة موجّهة إلى الجمهور والمنظمات لفهم التضليل الإعلامي ورصده.",
      items: [],
    },
    campagnes: {
      title: "الحملات",
      description: "حملات إعلامية للحدّ من انتشار المحتوى المضلِّل.",
      intro: "حملات إعلامية للحدّ من انتشار المحتوى المضلِّل.",
      items: [],
    },
    projets: {
      title: "المشاريع",
      description: "مشاريع تُنفَّذ مع الشركاء لتعزيز الوصول إلى معلومات ذات جودة.",
      intro: "مشاريع تُنفَّذ مع الشركاء لتعزيز الوصول إلى معلومات ذات جودة.",
      items: [
        {
          title: "مشروع التوأمة بين المبادرات الفرنكوفونية لمكافحة اضطرابات المعلومات",
          summary:
            "شاركت SaoCheck في هذا المشروع المدعوم من المنظمة الدولية للفرنكوفونية. تهدف برامج من هذا النوع إلى تعزيز قدرات المبادرات الفرنكوفونية العاملة في مجالات التحقق من الأخبار، والتربية على وسائل الإعلام والمعلومات، والاستخبارات مفتوحة المصدر (OSINT)، ومكافحة اضطرابات المعلومات.",
          partner: "المنظمة الدولية للفرنكوفونية (OIF)",
        },
      ],
    },
    publications: {
      title: "المنشورات",
      description: "تقارير ودراسات وأدلة ووثائق أخرى تُصدرها SaoCheck وشركاؤها.",
      intro: "تقارير ودراسات وأدلة ووثائق أخرى تُصدرها SaoCheck وشركاؤها.",
      items: [],
    },
  },
};

export const activityPath = (slug: string) => `${ROUTES.activites}/${slug}`;

/** Catégories d'activités dans la langue demandée, dans l'ordre d'affichage. */
export function getActivityCategories(language: Language): ActivityCategory[] {
  return CATEGORIES.map((category) => ({ ...category, ...TEXTS[language][category.slug] }));
}

/** Catégories d'activités dans la langue choisie par le visiteur. */
export function useActivityCategories(): ActivityCategory[] {
  const { language } = useLanguage();
  return useMemo(() => getActivityCategories(language), [language]);
}
