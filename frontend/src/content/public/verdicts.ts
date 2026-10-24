import type { Localized } from "../../i18n/localized";

// Page « Nos verdicts ». Les libellés et définitions des verdicts viennent de constants/editorial.ts.

export type VerdictsPageContent = {
  title: string;
  subtitle: string;
  countLabel: (count: number) => string;
  howTitle: string;
  howText: string;
  allTitle: string;
  allText: string;
};

export const verdictsPageContent: Localized<VerdictsPageContent> = {
  fr: {
    title: "Nos verdicts",
    subtitle: "Huit verdicts, chacun avec une définition précise, appliquée de manière cohérente à toutes nos vérifications.",
    countLabel: (count) => `${count} vérification${count > 1 ? "s" : ""} · Voir la liste`,
    howTitle: "Comment un verdict est choisi",
    howText: "Le verdict est déterminé à l'étape 7 de notre méthodologie, à partir des éléments de preuve analysés.",
    allTitle: "Toutes les vérifications",
    allText: "Parcourez nos vérifications et filtrez-les par verdict, thématique ou date.",
  },
  en: {
    title: "Our verdicts",
    subtitle: "Eight verdicts, each with a precise definition, applied consistently to all our fact-checks.",
    countLabel: (count) => `${count} fact-check${count === 1 ? "" : "s"} · See the list`,
    howTitle: "How a verdict is chosen",
    howText: "The verdict is decided at step 7 of our methodology, based on the evidence analysed.",
    allTitle: "All fact-checks",
    allText: "Browse our fact-checks and filter them by verdict, topic or date.",
  },
  ar: {
    title: "أحكامنا",
    subtitle: "ثمانية أحكام، لكلٍّ منها تعريف دقيق يُطبَّق بالطريقة نفسها على جميع تحققاتنا.",
    countLabel: (count) => `عدد التحققات: ${count} · عرض القائمة`,
    howTitle: "كيف يُختار الحكم",
    howText: "يُحدَّد الحكم في الخطوة السابعة من منهجيتنا، انطلاقًا من الأدلة التي جرى تحليلها.",
    allTitle: "جميع التحققات",
    allText: "تصفّح تحققاتنا وصنّفها حسب الحكم أو الموضوع أو التاريخ.",
  },
};
