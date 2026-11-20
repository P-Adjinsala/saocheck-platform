import type { Localized } from "../../i18n/localized";

// Pages « Éducation aux médias » (catalogue des cours) et « Cours ». Les cours viennent de data/mediaResources.ts.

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
  /** Catalogue et page de cours, présentés comme les cours en ligne de l'IFEF (Moodle). */
  courses: {
    courseNumber: (index: number) => string;
    modules: (count: number) => string;
    start: string;
    resume: string;
    review: string;
    progress: (done: number, total: number) => string;
    status: { new: string; started: string; done: string };
    indexTitle: string;
    indexToggle: string;
    overviewTitle: string;
    objectivesTitle: string;
    progressTitle: string;
    savedOnDevice: string;
    moduleLabel: (index: number) => string;
    lesson: string;
    media: { video: string; chart: string; table: string; image: string };
    markDone: string;
    markedDone: string;
    nextModule: string;
    finishTitle: string;
    finishText: string;
    restart: string;
    rows: { format: string; formatValue: string; level: string; levelValue: string; access: string; accessValue: string };
  };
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
    practicalGuide: "Micro-cours",
    steps: (count) => `${count} étapes`,
    readingTime: (minutes) => `${minutes} min de lecture`,
    shortTime: (minutes) => `${minutes} min`,
    readGuide: "Accéder au cours",
    carousel: "carrousel",
    previous: "Cours précédent",
    next: "Cours suivant",
    briefs: "En bref",
    allGuides: "Tous les cours",
    readAlso: "À lire aussi",
    fieldPhotos: "L'éducation aux médias sur le terrain",
    courses: {
      courseNumber: (index) => `Cours ${index}`,
      modules: (count) => `${count} module${count > 1 ? "s" : ""}`,
      start: "Commencer le cours",
      resume: "Continuer",
      review: "Revoir le cours",
      progress: (done, total) => `${done} sur ${total} modules terminés`,
      status: { new: "Non commencé", started: "En cours", done: "Terminé" },
      indexTitle: "Sommaire du cours",
      indexToggle: "Afficher le sommaire",
      overviewTitle: "Présentation du cours",
      objectivesTitle: "Objectifs d'apprentissage",
      progressTitle: "Votre progression",
      savedOnDevice: "Votre progression est enregistrée sur cet appareil, sans compte.",
      moduleLabel: (index) => `Module ${index}`,
      lesson: "Leçon",
      media: { video: "Vidéo", chart: "Graphique", table: "Tableau", image: "Image" },
      markDone: "Marquer comme terminé",
      markedDone: "Terminé",
      nextModule: "Module suivant",
      finishTitle: "Cours terminé",
      finishText: "Vous avez terminé tous les modules de ce cours. Poursuivez avec un autre cours de l'espace EMI.",
      restart: "Recommencer le cours",
      rows: {
        format: "Format",
        formatValue: "Micro-cours à suivre à son rythme",
        level: "Public",
        levelValue: "Tous publics",
        access: "Accès",
        accessValue: "Libre et gratuit",
      },
    },
    guide: {
      notFoundTitle: "Cours introuvable",
      notFoundText: "Ce cours n'existe pas ou n'est plus disponible.",
      backLabel: "Retour aux ressources",
      learnTitle: "Ce que vous allez apprendre",
      contentTitle: "Contenu du guide",
      chapterTitle: (index, title) => `Partie ${index} : ${title}`,
      points: (count) => `${count} point${count > 1 ? "s" : ""}`,
      otherGuides: "Autres cours",
      infoLabel: "Informations sur le cours",
      includes: "Ce cours comprend :",
      rows: { category: "Rubrique", parts: "Modules", reading: "Lecture", format: "Format", language: "Langue" },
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
    practicalGuide: "Micro-course",
    steps: (count) => `${count} steps`,
    readingTime: (minutes) => `${minutes} min read`,
    shortTime: (minutes) => `${minutes} min`,
    readGuide: "Go to the course",
    carousel: "carousel",
    previous: "Previous course",
    next: "Next course",
    briefs: "In brief",
    allGuides: "All courses",
    readAlso: "Also worth reading",
    fieldPhotos: "Media literacy in the field",
    courses: {
      courseNumber: (index) => `Course ${index}`,
      modules: (count) => `${count} module${count === 1 ? "" : "s"}`,
      start: "Start the course",
      resume: "Continue",
      review: "Review the course",
      progress: (done, total) => `${done} of ${total} modules completed`,
      status: { new: "Not started", started: "In progress", done: "Completed" },
      indexTitle: "Course index",
      indexToggle: "Show the course index",
      overviewTitle: "About this course",
      objectivesTitle: "Learning objectives",
      progressTitle: "Your progress",
      savedOnDevice: "Your progress is saved on this device, no account needed.",
      moduleLabel: (index) => `Module ${index}`,
      lesson: "Lesson",
      media: { video: "Video", chart: "Chart", table: "Table", image: "Image" },
      markDone: "Mark as done",
      markedDone: "Done",
      nextModule: "Next module",
      finishTitle: "Course completed",
      finishText: "You have completed every module of this course. Carry on with another course in the media literacy space.",
      restart: "Restart the course",
      rows: {
        format: "Format",
        formatValue: "Self-paced micro-course",
        level: "Audience",
        levelValue: "Everyone",
        access: "Access",
        accessValue: "Open and free",
      },
    },
    guide: {
      notFoundTitle: "Course not found",
      notFoundText: "This course does not exist or is no longer available.",
      backLabel: "Back to the resources",
      learnTitle: "What you will learn",
      contentTitle: "Guide contents",
      chapterTitle: (index, title) => `Part ${index}: ${title}`,
      points: (count) => `${count} point${count === 1 ? "" : "s"}`,
      otherGuides: "Other courses",
      infoLabel: "About this course",
      includes: "This course includes:",
      rows: { category: "Section", parts: "Modules", reading: "Reading time", format: "Format", language: "Language" },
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
    practicalGuide: "دورة مصغّرة",
    steps: (count) => `${count} خطوات`,
    readingTime: (minutes) => `${minutes} د للقراءة`,
    shortTime: (minutes) => `${minutes} د`,
    readGuide: "ادخل إلى الدورة",
    carousel: "عرض متتابع",
    previous: "الدورة السابقة",
    next: "الدورة التالية",
    briefs: "باختصار",
    allGuides: "جميع الدورات",
    readAlso: "اقرأ أيضًا",
    fieldPhotos: "التربية على وسائل الإعلام في الميدان",
    courses: {
      courseNumber: (index) => `الدورة ${index}`,
      modules: (count) => `عدد الوحدات: ${count}`,
      start: "ابدأ الدورة",
      resume: "تابِع",
      review: "راجِع الدورة",
      progress: (done, total) => `أُنجزت ${done} من أصل ${total} وحدات`,
      status: { new: "لم تبدأ", started: "قيد المتابعة", done: "مكتملة" },
      indexTitle: "فهرس الدورة",
      indexToggle: "عرض فهرس الدورة",
      overviewTitle: "تقديم الدورة",
      objectivesTitle: "أهداف التعلّم",
      progressTitle: "تقدّمك",
      savedOnDevice: "يُحفظ تقدّمك على هذا الجهاز، دون الحاجة إلى حساب.",
      moduleLabel: (index) => `الوحدة ${index}`,
      lesson: "درس",
      media: { video: "فيديو", chart: "رسم بياني", table: "جدول", image: "صورة" },
      markDone: "وضع علامة «مكتمل»",
      markedDone: "مكتمل",
      nextModule: "الوحدة التالية",
      finishTitle: "اكتملت الدورة",
      finishText: "لقد أنهيت جميع وحدات هذه الدورة. تابِع مع دورة أخرى من فضاء التربية الإعلامية.",
      restart: "أعِد الدورة من البداية",
      rows: {
        format: "الصيغة",
        formatValue: "دورة مصغّرة تتابعها بإيقاعك",
        level: "الجمهور",
        levelValue: "الجميع",
        access: "الوصول",
        accessValue: "مفتوح ومجاني",
      },
    },
    guide: {
      notFoundTitle: "الدورة غير موجودة",
      notFoundText: "هذه الدورة غير موجودة أو لم تعد متاحة.",
      backLabel: "العودة إلى الموارد",
      learnTitle: "ما الذي ستتعلّمه",
      contentTitle: "محتوى الدليل",
      chapterTitle: (index, title) => `الجزء ${index}: ${title}`,
      points: (count) => `عدد النقاط: ${count}`,
      otherGuides: "دورات أخرى",
      infoLabel: "معلومات عن الدورة",
      includes: "تتضمّن هذه الدورة:",
      rows: { category: "القسم", parts: "الوحدات", reading: "مدة القراءة", format: "الصيغة", language: "اللغة" },
      languageName: "العربية",
      team: "فريق SaoCheck",
      teamRole: "التربية الإعلامية",
      socialLabel: (network) => `SaoCheck على ${network}`,
      seeTeam: "تعرّف على فريق التحرير",
      allResources: "جميع الموارد",
    },
  },
};
