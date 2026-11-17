import type { Localized } from "../../i18n/localized";

// Pages « Éducation aux médias » et « Guide ». Les guides viennent de data/mediaResources.ts.

export type EducationContent = {
  title: string;
  heading: string;
  categoriesLabel: string;
  featured: string;
  practicalGuide: string;
  steps: (count: number) => string;
  readingTime: (minutes: number) => string;
  shortTime: (minutes: number) => string;
  readGuide: string;
  carousel: string;
  previous: string;
  next: string;
  briefs: string;
  allGuides: string;
  readAlso: string;
  fieldPhotos: string;
  guide: {
    notFoundTitle: string;
    notFoundText: string;
    backLabel: string;
    learnTitle: string;
    contentTitle: string;
    chapterTitle: (index: number, title: string) => string;
    points: (count: number) => string;
    otherGuides: string;
    infoLabel: string;
    includes: string;
    rows: { category: string; parts: string; reading: string; format: string; language: string };
    languageName: string;
    team: string;
    teamRole: string;
    socialLabel: (network: string) => string;
    seeTeam: string;
    allResources: string;
  };
};

export const educationContent: Localized<EducationContent> = {
  fr: {
    title: "Éducation aux médias",
    heading: "Éducation aux médias et à l'information",
    categoriesLabel: "Rubriques",
    featured: "À la une",
    practicalGuide: "Guide pratique",
    steps: (count) => `${count} étapes`,
    readingTime: (minutes) => `${minutes} min de lecture`,
    shortTime: (minutes) => `${minutes} min`,
    readGuide: "Lire le guide",
    carousel: "carrousel",
    previous: "Guide précédent",
    next: "Guide suivant",
    briefs: "En bref",
    allGuides: "Tous les guides",
    readAlso: "À lire aussi",
    fieldPhotos: "L'éducation aux médias sur le terrain",
    guide: {
      notFoundTitle: "Guide introuvable",
      notFoundText: "Ce guide n'existe pas ou n'est plus disponible.",
      backLabel: "Retour aux ressources",
      learnTitle: "Ce que vous allez apprendre",
      contentTitle: "Contenu du guide",
      chapterTitle: (index, title) => `Partie ${index} : ${title}`,
      points: (count) => `${count} point${count > 1 ? "s" : ""}`,
      otherGuides: "Autres guides",
      infoLabel: "Informations sur le guide",
      includes: "Ce guide comprend :",
      rows: { category: "Rubrique", parts: "Parties", reading: "Lecture", format: "Format", language: "Langue" },
      languageName: "Français",
      team: "Équipe SaoCheck",
      teamRole: "Éducation aux médias",
      socialLabel: (network) => `SaoCheck sur ${network}`,
      seeTeam: "Voir l'équipe éditoriale",
      allResources: "Toutes les ressources",
    },
  },
  en: {
    title: "Media literacy",
    heading: "Media and information literacy",
    categoriesLabel: "Sections",
    featured: "Featured",
    practicalGuide: "Practical guide",
    steps: (count) => `${count} steps`,
    readingTime: (minutes) => `${minutes} min read`,
    shortTime: (minutes) => `${minutes} min`,
    readGuide: "Read the guide",
    carousel: "carousel",
    previous: "Previous guide",
    next: "Next guide",
    briefs: "In brief",
    allGuides: "All guides",
    readAlso: "Also worth reading",
    fieldPhotos: "Media literacy in the field",
    guide: {
      notFoundTitle: "Guide not found",
      notFoundText: "This guide does not exist or is no longer available.",
      backLabel: "Back to the resources",
      learnTitle: "What you will learn",
      contentTitle: "Guide contents",
      chapterTitle: (index, title) => `Part ${index}: ${title}`,
      points: (count) => `${count} point${count === 1 ? "" : "s"}`,
      otherGuides: "Other guides",
      infoLabel: "About this guide",
      includes: "This guide includes:",
      rows: { category: "Section", parts: "Parts", reading: "Reading time", format: "Format", language: "Language" },
      languageName: "English",
      team: "SaoCheck team",
      teamRole: "Media literacy",
      socialLabel: (network) => `SaoCheck on ${network}`,
      seeTeam: "Meet the editorial team",
      allResources: "All resources",
    },
  },
  ar: {
    title: "التربية الإعلامية",
    heading: "التربية على وسائل الإعلام والمعلومات",
    categoriesLabel: "الأقسام",
    featured: "في الواجهة",
    practicalGuide: "دليل عملي",
    steps: (count) => `${count} خطوات`,
    readingTime: (minutes) => `${minutes} د للقراءة`,
    shortTime: (minutes) => `${minutes} د`,
    readGuide: "اقرأ الدليل",
    carousel: "عرض متتابع",
    previous: "الدليل السابق",
    next: "الدليل التالي",
    briefs: "باختصار",
    allGuides: "جميع الأدلة",
    readAlso: "اقرأ أيضًا",
    fieldPhotos: "التربية على وسائل الإعلام في الميدان",
    guide: {
      notFoundTitle: "الدليل غير موجود",
      notFoundText: "هذا الدليل غير موجود أو لم يعد متاحًا.",
      backLabel: "العودة إلى الموارد",
      learnTitle: "ما الذي ستتعلّمه",
      contentTitle: "محتوى الدليل",
      chapterTitle: (index, title) => `الجزء ${index}: ${title}`,
      points: (count) => `عدد النقاط: ${count}`,
      otherGuides: "أدلة أخرى",
      infoLabel: "معلومات عن الدليل",
      includes: "يتضمّن هذا الدليل:",
      rows: { category: "القسم", parts: "الأجزاء", reading: "مدة القراءة", format: "الصيغة", language: "اللغة" },
      languageName: "العربية",
      team: "فريق SaoCheck",
      teamRole: "التربية الإعلامية",
      socialLabel: (network) => `SaoCheck على ${network}`,
      seeTeam: "تعرّف على فريق التحرير",
      allResources: "جميع الموارد",
    },
  },
};
