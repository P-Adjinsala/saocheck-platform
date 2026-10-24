import type { Localized } from "../../i18n/localized";

// Page « Corrections et mises à jour ». Le texte des corrections vient de chaque fact-check
// et reste dans la langue de publication de l'article.

export type CorrectionsContent = {
  title: string;
  subtitle: string;
  stats: { total: string; corrections: string; updates: string };
  historyTitle: string;
  filterLabel: string;
  tabs: { all: string; correction: string; update: string };
  badge: { correction: string; update: string };
  emptyTitle: string;
  emptyText: string;
  reportTitle: string;
  reportText: string;
  policyTitle: string;
  policyText: string;
};

export const correctionsContent: Localized<CorrectionsContent> = {
  fr: {
    title: "Corrections et mises à jour",
    subtitle: "L'historique des corrections et mises à jour significatives apportées aux vérifications de SaoCheck.",
    stats: { total: "au total", corrections: "corrections", updates: "mises à jour" },
    historyTitle: "Historique",
    filterLabel: "Filtrer par type",
    tabs: { all: "Tout", correction: "Corrections", update: "Mises à jour" },
    badge: { correction: "Correction", update: "Mise à jour" },
    emptyTitle: "Aucune correction ni mise à jour n'a été publiée à ce jour.",
    emptyText:
      "Lorsqu'une erreur est confirmée ou qu'une vérification est complétée, nous le signalons dans l'article concerné et en gardons la trace ici.",
    reportTitle: "Vous avez repéré une erreur ?",
    reportText: "Signalez-la-nous, avec des sources publiques et vérifiables lorsque c'est possible.",
    policyTitle: "Notre politique de correction",
    policyText: "Comment nous traitons les signalements et ce qui se passe lorsqu'une erreur est confirmée.",
  },
  en: {
    title: "Corrections and updates",
    subtitle: "The record of significant corrections and updates made to SaoCheck's fact-checks.",
    stats: { total: "in total", corrections: "corrections", updates: "updates" },
    historyTitle: "Record",
    filterLabel: "Filter by type",
    tabs: { all: "All", correction: "Corrections", update: "Updates" },
    badge: { correction: "Correction", update: "Update" },
    emptyTitle: "No corrections or updates have been published so far.",
    emptyText:
      "When an error is confirmed or a fact-check is supplemented, we flag it in the article concerned and keep a record of it here.",
    reportTitle: "Spotted an error?",
    reportText: "Report it to us, with public and verifiable sources wherever possible.",
    policyTitle: "Our corrections policy",
    policyText: "How we handle reports and what happens when an error is confirmed.",
  },
  ar: {
    title: "التصحيحات والتحديثات",
    subtitle: "سجلّ التصحيحات والتحديثات الجوهرية التي أُدخلت على تحققات SaoCheck.",
    stats: { total: "المجموع", corrections: "تصحيحات", updates: "تحديثات" },
    historyTitle: "السجلّ",
    filterLabel: "التصفية حسب النوع",
    tabs: { all: "الكل", correction: "التصحيحات", update: "التحديثات" },
    badge: { correction: "تصحيح", update: "تحديث" },
    emptyTitle: "لم يُنشر أي تصحيح أو تحديث حتى الآن.",
    emptyText: "عندما يتأكّد خطأ ما أو يُستكمل تحقق ما، نُشير إلى ذلك في المقال المعني ونحتفظ بأثره هنا.",
    reportTitle: "هل رصدت خطأً؟",
    reportText: "أبلغنا به، مع مصادر علنية يمكن التحقق منها كلما أمكن.",
    policyTitle: "سياسة التصحيح الخاصة بنا",
    policyText: "كيف نعالج البلاغات، وماذا يحدث عندما يتأكّد الخطأ.",
  },
};
