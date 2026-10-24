import type { Language } from "../../i18n";
import type { Localized } from "../../i18n/localized";

/*
 * Interface des pages « Vérifications » et « Fiche d'une vérification ».
 * Le texte des fact-checks n'est pas traduit ici : chaque article reste dans sa langue de publication
 * (cahier, sections 37 et 45). Une version dans une autre langue est un article distinct, relié par `translationSlug`.
 */

export const PERIODS = ["all", "today", "week", "month", "year", "custom"] as const;
export type Period = (typeof PERIODS)[number];

type SourceType = "primaire" | "secondaire" | "expert";

export type VerificationsContent = {
  list: {
    title: string;
    intro: string;
    filtersLabel: string;
    search: string;
    searchPlaceholder: string;
    verdict: string;
    allVerdicts: string;
    thematique: string;
    allThematiques: string;
    date: string;
    periods: Record<Period, string>;
    from: string;
    to: string;
    reset: string;
    featured: string;
    latest: string;
    all: string;
    results: string;
    resultCount: (count: number) => string;
    previousPage: string;
    nextPage: string;
    pagination: string;
    emptyTitle: string;
    emptyText: string;
    resetFilters: string;
  };
  detail: {
    notFoundTitle: string;
    notFoundText: string;
    backLabel: string;
    understandVerdicts: string;
    verdictLabel: (verdict: string) => string;
    by: string;
    updatedOn: string;
    readingTime: (minutes: number) => string;
    credit: (credit: string) => string;
    correction: string;
    update: string;
    correctionPolicy: string;
    briefLabel: string;
    claim: string;
    evidenceShows: string;
    verdict: string;
    postDeleted: string;
    seePost: string;
    archive: (date?: string) => string;
    context: string;
    howWeChecked: string;
    evidence: string;
    evidenceSource: (source: string) => string;
    evidenceCredit: (credit: string) => string;
    response: string;
    responseReceived: (party: string, response: string) => string;
    responseMissing: (party: string, date?: string) => string;
    sources: string;
    sourceInterest: (interest: string) => string;
    sourceTypes: Record<SourceType, string>;
    howWeChooseSources: string;
    conclusion: string;
    sideLabel: string;
    summary: string;
    teamTitle: string;
    verifiedBy: string;
    editedBy: string;
    approvedBy: string;
    seeTeam: string;
    share: string;
    copyLink: string;
    linkCopied: string;
    errorTitle: string;
    errorText: string;
    reportError: string;
    othersTitle: string;
    allVerifications: string;
    languageNames: Record<Language, string>;
    /** Avertissement affiché quand l'article n'est pas dans la langue choisie par le visiteur. */
    articleLanguage: (languageName: string) => string;
    readTranslation: (languageName: string) => string;
  };
};

export const verificationsContent: Localized<VerificationsContent> = {
  fr: {
    list: {
      title: "Vérifications",
      intro: "Parcourez nos vérifications et filtrez-les par verdict, thématique ou date.",
      filtersLabel: "Filtrer les vérifications",
      search: "Recherche",
      searchPlaceholder: "Rechercher...",
      verdict: "Verdict",
      allVerdicts: "Tous les verdicts",
      thematique: "Thématique",
      allThematiques: "Toutes les thématiques",
      date: "Date",
      periods: {
        all: "Toutes les dates",
        today: "Aujourd'hui",
        week: "Cette semaine",
        month: "Ce mois",
        year: "Cette année",
        custom: "Personnalisé",
      },
      from: "Du",
      to: "Au",
      reset: "Réinitialiser",
      featured: "À la une",
      latest: "Dernières vérifications",
      all: "Toutes les vérifications",
      results: "Résultats",
      resultCount: (count) => `${count} résultat${count > 1 ? "s" : ""}`,
      previousPage: "Page précédente",
      nextPage: "Page suivante",
      pagination: "Pagination",
      emptyTitle: "Aucune vérification trouvée",
      emptyText: "Aucune vérification ne correspond à ces critères. Modifiez vos filtres ou essayez un autre mot-clé.",
      resetFilters: "Réinitialiser les filtres",
    },
    detail: {
      notFoundTitle: "Vérification introuvable",
      notFoundText: "Cette vérification n'existe pas ou n'est plus disponible.",
      backLabel: "Retour aux vérifications",
      understandVerdicts: "Comprendre nos verdicts",
      verdictLabel: (verdict) => `Verdict : ${verdict}`,
      by: "Par",
      updatedOn: "Mis à jour le",
      readingTime: (minutes) => `${minutes} min de lecture`,
      credit: (credit) => ` — Crédit : ${credit}`,
      correction: "CORRECTION",
      update: "MISE À JOUR",
      correctionPolicy: "Notre politique de correction",
      briefLabel: "En bref",
      claim: "Ce qui est affirmé",
      evidenceShows: "Ce que montrent les preuves",
      verdict: "Verdict",
      postDeleted: "Publication supprimée",
      seePost: "Voir la publication",
      archive: (date) => (date ? `Archive du ${date}` : "Archive"),
      context: "Le contexte",
      howWeChecked: "Comment nous avons vérifié",
      evidence: "Les preuves",
      evidenceSource: (source) => `Source : ${source}`,
      evidenceCredit: (credit) => `Crédit : ${credit}`,
      response: "Réponse de la personne concernée",
      responseReceived: (party, response) => `${party} nous a répondu que ${response}`,
      responseMissing: (party, date) =>
        `SaoCheck a sollicité ${party}${date ? ` le ${date}` : ""}, mais n'a pas reçu de réponse au moment de la publication.`,
      sources: "Sources utilisées",
      sourceInterest: (interest) => `Intérêt à signaler : ${interest}`,
      sourceTypes: { primaire: "Source primaire", secondaire: "Source secondaire", expert: "Avis d'expert" },
      howWeChooseSources: "Comment nous choisissons nos sources",
      conclusion: "Conclusion",
      sideLabel: "Informations complémentaires",
      summary: "Sommaire",
      teamTitle: "L'équipe de cette vérification",
      verifiedBy: "Vérifié par",
      editedBy: "Édité par",
      approvedBy: "Validé par",
      seeTeam: "Voir l'équipe éditoriale",
      share: "Partager",
      copyLink: "Copier le lien",
      linkCopied: "Lien copié",
      errorTitle: "Une erreur dans cet article ?",
      errorText: "Signalez-la-nous, avec des sources vérifiables.",
      reportError: "Signaler une erreur",
      othersTitle: "Lire les autres vérifications",
      allVerifications: "Toutes les vérifications",
      languageNames: { fr: "français", en: "anglais", ar: "arabe" },
      articleLanguage: (name) => `Cette vérification est publiée en ${name}.`,
      readTranslation: (name) => `Lire la version en ${name}`,
    },
  },

  en: {
    list: {
      title: "Fact-checks",
      intro: "Browse our fact-checks and filter them by verdict, topic or date.",
      filtersLabel: "Filter fact-checks",
      search: "Search",
      searchPlaceholder: "Search...",
      verdict: "Verdict",
      allVerdicts: "All verdicts",
      thematique: "Topic",
      allThematiques: "All topics",
      date: "Date",
      periods: {
        all: "All dates",
        today: "Today",
        week: "This week",
        month: "This month",
        year: "This year",
        custom: "Custom",
      },
      from: "From",
      to: "To",
      reset: "Reset",
      featured: "Featured",
      latest: "Latest fact-checks",
      all: "All fact-checks",
      results: "Results",
      resultCount: (count) => `${count} result${count === 1 ? "" : "s"}`,
      previousPage: "Previous page",
      nextPage: "Next page",
      pagination: "Pagination",
      emptyTitle: "No fact-checks found",
      emptyText: "No fact-check matches these criteria. Change your filters or try another keyword.",
      resetFilters: "Reset filters",
    },
    detail: {
      notFoundTitle: "Fact-check not found",
      notFoundText: "This fact-check does not exist or is no longer available.",
      backLabel: "Back to fact-checks",
      understandVerdicts: "Understanding our verdicts",
      verdictLabel: (verdict) => `Verdict: ${verdict}`,
      by: "By",
      updatedOn: "Updated on",
      readingTime: (minutes) => `${minutes} min read`,
      credit: (credit) => ` — Credit: ${credit}`,
      correction: "CORRECTION",
      update: "UPDATE",
      correctionPolicy: "Our corrections policy",
      briefLabel: "In brief",
      claim: "What is being claimed",
      evidenceShows: "What the evidence shows",
      verdict: "Verdict",
      postDeleted: "Post deleted",
      seePost: "See the post",
      archive: (date) => (date ? `Archive of ${date}` : "Archive"),
      context: "The context",
      howWeChecked: "How we checked",
      evidence: "The evidence",
      evidenceSource: (source) => `Source: ${source}`,
      evidenceCredit: (credit) => `Credit: ${credit}`,
      response: "Response from the person concerned",
      responseReceived: (party, response) => `${party} told us: ${response}`,
      responseMissing: (party, date) =>
        `SaoCheck contacted ${party}${date ? ` on ${date}` : ""}, but had not received a response at the time of publication.`,
      sources: "Sources used",
      sourceInterest: (interest) => `Interest to declare: ${interest}`,
      sourceTypes: { primaire: "Primary source", secondaire: "Secondary source", expert: "Expert opinion" },
      howWeChooseSources: "How we choose our sources",
      conclusion: "Conclusion",
      sideLabel: "Further information",
      summary: "Contents",
      teamTitle: "The team behind this fact-check",
      verifiedBy: "Checked by",
      editedBy: "Edited by",
      approvedBy: "Approved by",
      seeTeam: "Meet the editorial team",
      share: "Share",
      copyLink: "Copy link",
      linkCopied: "Link copied",
      errorTitle: "Spotted an error in this article?",
      errorText: "Report it to us, with verifiable sources.",
      reportError: "Report an error",
      othersTitle: "Read other fact-checks",
      allVerifications: "All fact-checks",
      languageNames: { fr: "French", en: "English", ar: "Arabic" },
      articleLanguage: (name) => `This fact-check is published in ${name}.`,
      readTranslation: (name) => `Read the ${name} version`,
    },
  },

  ar: {
    list: {
      title: "التحققات",
      intro: "تصفّح تحققاتنا وصنّفها حسب الحكم أو الموضوع أو التاريخ.",
      filtersLabel: "تصفية التحققات",
      search: "بحث",
      searchPlaceholder: "ابحث...",
      verdict: "الحكم",
      allVerdicts: "جميع الأحكام",
      thematique: "الموضوع",
      allThematiques: "جميع المواضيع",
      date: "التاريخ",
      periods: {
        all: "كل التواريخ",
        today: "اليوم",
        week: "هذا الأسبوع",
        month: "هذا الشهر",
        year: "هذه السنة",
        custom: "فترة مخصّصة",
      },
      from: "من",
      to: "إلى",
      reset: "إعادة الضبط",
      featured: "في الواجهة",
      latest: "آخر التحققات",
      all: "جميع التحققات",
      results: "النتائج",
      resultCount: (count) => `عدد النتائج: ${count}`,
      previousPage: "الصفحة السابقة",
      nextPage: "الصفحة التالية",
      pagination: "ترقيم الصفحات",
      emptyTitle: "لم يُعثر على أي تحقق",
      emptyText: "لا يوجد تحقق يطابق هذه المعايير. عدّل عوامل التصفية أو جرّب كلمة مفتاحية أخرى.",
      resetFilters: "إعادة ضبط عوامل التصفية",
    },
    detail: {
      notFoundTitle: "التحقق غير موجود",
      notFoundText: "هذا التحقق غير موجود أو لم يعد متاحًا.",
      backLabel: "العودة إلى التحققات",
      understandVerdicts: "فهم أحكامنا",
      verdictLabel: (verdict) => `الحكم: ${verdict}`,
      by: "بقلم",
      updatedOn: "حُدِّث في",
      readingTime: (minutes) => `${minutes} د للقراءة`,
      credit: (credit) => ` — حقوق الصورة: ${credit}`,
      correction: "تصحيح",
      update: "تحديث",
      correctionPolicy: "سياسة التصحيح الخاصة بنا",
      briefLabel: "باختصار",
      claim: "ما الذي يُدّعى",
      evidenceShows: "ما تُظهره الأدلة",
      verdict: "الحكم",
      postDeleted: "منشور محذوف",
      seePost: "عرض المنشور",
      archive: (date) => (date ? `أرشيف بتاريخ ${date}` : "الأرشيف"),
      context: "السياق",
      howWeChecked: "كيف تحققنا",
      evidence: "الأدلة",
      evidenceSource: (source) => `المصدر: ${source}`,
      evidenceCredit: (credit) => `حقوق الصورة: ${credit}`,
      response: "ردّ الشخص المعني",
      responseReceived: (party, response) => `ردّ ${party} علينا بما يلي: ${response}`,
      responseMissing: (party, date) => `تواصلت SaoCheck مع ${party}${date ? ` في ${date}` : ""}، لكنها لم تتلقَّ ردًا حتى وقت النشر.`,
      sources: "المصادر المستخدمة",
      sourceInterest: (interest) => `مصلحة يجب ذكرها: ${interest}`,
      sourceTypes: { primaire: "مصدر أولي", secondaire: "مصدر ثانوي", expert: "رأي خبير" },
      howWeChooseSources: "كيف نختار مصادرنا",
      conclusion: "الخلاصة",
      sideLabel: "معلومات إضافية",
      summary: "المحتويات",
      teamTitle: "فريق هذا التحقق",
      verifiedBy: "تحقّق منه",
      editedBy: "حرّره",
      approvedBy: "اعتمده",
      seeTeam: "تعرّف على فريق التحرير",
      share: "شارك",
      copyLink: "نسخ الرابط",
      linkCopied: "تم نسخ الرابط",
      errorTitle: "هل يتضمّن هذا المقال خطأً؟",
      errorText: "أبلغنا به، مع مصادر يمكن التحقق منها.",
      reportError: "الإبلاغ عن خطأ",
      othersTitle: "اقرأ تحققات أخرى",
      allVerifications: "جميع التحققات",
      languageNames: { fr: "الفرنسية", en: "الإنجليزية", ar: "العربية" },
      articleLanguage: (name) => `نُشر هذا التحقق باللغة ${name}.`,
      readTranslation: (name) => `اقرأ النسخة ${name}`,
    },
  },
};
