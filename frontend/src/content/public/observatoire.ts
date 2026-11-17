import type { Localized } from "../../i18n/localized";

// Page « Observatoire de l'information » : le tableau de bord et la veille de l'équipe, en lecture publique,
// puis l'historique des corrections (textes de content/public/corrections.ts).

export type ObservatoireContent = {
  eyebrow: string;
  title: string;
  subtitle: string;
  tabsLabel: string;
  tabs: { overview: string; monitoring: string; corrections: string };
  methodTitle: string;
  methodText: string;
  /** Libellés des écrans de l'équipe quand ils sont affichés sur le portail. */
  publicAlertTitle: (reference: string) => string;
  publicSignalTitle: string;
  publicStatus: Record<string, string>;
  submit: string;
  correctionsTitle: string;
  correctionsText: string;
};

export const observatoireContent: Localized<ObservatoireContent> = {
  fr: {
    eyebrow: "Comment nous travaillons",
    title: "Observatoire de l'information",
    subtitle:
      "Le tableau de bord de la veille SaoCheck, en direct : ce que nous surveillons, les signaux détectés, leur gravité, les plateformes et les tendances.",
    tabsLabel: "Vues de l'observatoire",
    tabs: { overview: "Tableau de bord", monitoring: "Veille", corrections: "Corrections" },
    methodTitle: "Ce que montre cette page",
    methodText:
      "Les mêmes chiffres que le tableau de bord de l'équipe, recalculés toutes les deux minutes. Le texte des contenus signalés n'est jamais publié : une rumeur n'apparaît sur le site qu'une fois vérifiée, dans un article. Un signal ou une alerte n'est pas un verdict.",
    publicAlertTitle: (reference) => `Alerte ${reference} : contenu en cours d'examen`,
    publicSignalTitle: "Contenu en cours d'examen par l'équipe",
    publicStatus: { pending: "En attente", in_review: "En cours", verified: "Traité", dismissed: "Écarté" },
    submit: "Soumettre une information",
    correctionsTitle: "Corrections et mises à jour",
    correctionsText: "L'historique des corrections et mises à jour significatives apportées à nos vérifications.",
  },
  en: {
    eyebrow: "How we work",
    title: "Information observatory",
    subtitle: "SaoCheck's monitoring dashboard, live: what we track, the signals detected, their severity, the platforms and the trends.",
    tabsLabel: "Observatory views",
    tabs: { overview: "Dashboard", monitoring: "Monitoring", corrections: "Corrections" },
    methodTitle: "What this page shows",
    methodText:
      "The same figures as the team's dashboard, recalculated every two minutes. The text of flagged content is never published: a rumour only appears on the site once it has been checked, in an article. A signal or an alert is not a verdict.",
    publicAlertTitle: (reference) => `Alert ${reference}: content under review`,
    publicSignalTitle: "Content under review by the team",
    publicStatus: { pending: "Pending", in_review: "In progress", verified: "Processed", dismissed: "Dismissed" },
    submit: "Submit information",
    correctionsTitle: "Corrections and updates",
    correctionsText: "The record of significant corrections and updates made to our fact-checks.",
  },
  ar: {
    eyebrow: "كيف نعمل",
    title: "مرصد المعلومات",
    subtitle: "لوحة رصد SaoCheck مباشرةً: ما نرصده، والإشارات المكتشفة، ودرجة خطورتها، والمنصات، والاتجاهات.",
    tabsLabel: "عروض المرصد",
    tabs: { overview: "لوحة التحكم", monitoring: "الرصد", corrections: "التصحيحات" },
    methodTitle: "ما تعرضه هذه الصفحة",
    methodText:
      "الأرقام نفسها التي تعرضها لوحة الفريق، يُعاد حسابها كل دقيقتين. لا يُنشر أبدًا نص المحتويات المرصودة: لا تظهر الشائعة على الموقع إلا بعد التحقق منها، في مقال. والإشارة أو التنبيه ليسا حكمًا.",
    publicAlertTitle: (reference) => `التنبيه ${reference}: محتوى قيد الفحص`,
    publicSignalTitle: "محتوى قيد الفحص لدى الفريق",
    publicStatus: { pending: "في الانتظار", in_review: "قيد المعالجة", verified: "تمت معالجته", dismissed: "مستبعد" },
    submit: "إرسال معلومة",
    correctionsTitle: "التصحيحات والتحديثات",
    correctionsText: "سجلّ التصحيحات والتحديثات المهمة التي أُدخلت على تحققاتنا.",
  },
};
