import type { Localized } from "../../i18n/localized";

// Pages « Éducation aux médias » (catalogue des cours) et « Cours ». Les cours viennent de data/mediaResources.ts.

export type EducationContent = {
  title: string;
  heading: string;
  categoriesLabel: string;
  featured: string;
  practicalGuide: string;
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
  parcours: {
    sheetTitle: string;
    sheet: { domain: string; level: string; duration: string; modality: string; language: string; audience: string };
    competenceTitle: string;
    objectivesIntro: string;
    programmeTitle: string;
    lessons: (count: number) => string;
    lessonLabel: (module: number, lesson: number) => string;
    keyPoint: string;
    evaluationTitle: string;
    evaluationIntro: (questions: number, pass: number) => string;
    quizTitle: string;
    answered: (done: number, total: number) => string;
    submit: string;
    answerAll: string;
    retry: string;
    score: (good: number, total: number) => string;
    passedTitle: string;
    passedText: (pass: number) => string;
    failedTitle: string;
    failedText: (pass: number) => string;
    correct: string;
    incorrect: string;
    goodAnswer: string;
    certificateTitle: string;
    certificateIntro: string;
    nameLabel: string;
    namePlaceholder: string;
    nameInvalid: string;
    download: string;
    preparing: string;
    certificateNote: string;
    practicalTitle: string;
    conclusionTitle: string;
    trainerTitle: string;
    trainerIntro: string;
    showTrainer: string;
    hideTrainer: string;
    pdf: {
      /** Titre sur deux lignes : « ATTESTATION » / « DE FIN DE FORMATION ». */
      heading: [string, string];
      certifies: string;
      followed: string;
      domain: string;
      duration: (value: string) => string;
      result: (good: number, total: number, percent: number) => string;
      issued: (date: string) => string;
      code: (value: string) => string;
      note: string;
      referenceLabel: string;
      issuer: string;
      issuerRole: string;
    };
  };
  guide: {
    notFoundTitle: string;
    notFoundText: string;
    backLabel: string;
    otherGuides: string;
    rows: { category: string; parts: string; reading: string; language: string };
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
    practicalGuide: "Parcours de formation",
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
        formatValue: "Cours à suivre à son rythme",
        level: "Public",
        levelValue: "Tous publics",
        access: "Accès",
        accessValue: "Libre et gratuit",
      },
    },
    parcours: {
      sheetTitle: "Fiche pédagogique",
      sheet: { domain: "Domaine", level: "Niveau", duration: "Durée indicative", modality: "Modalité", language: "Langue", audience: "Public cible" },
      competenceTitle: "Compétence générale visée",
      objectivesIntro: "À la fin de cette formation, vous serez capable de :",
      programmeTitle: "Programme de formation",
      lessons: (count) => `${count} leçon${count > 1 ? "s" : ""}`,
      lessonLabel: (module, lesson) => `${module}.${lesson}`,
      keyPoint: "À retenir",
      evaluationTitle: "Évaluation finale",
      evaluationIntro: (questions, pass) =>
        `Un quiz de ${questions} questions pour vérifier vos acquis. Avec au moins ${pass} % de bonnes réponses, vous pouvez télécharger votre attestation de fin de formation.`,
      quizTitle: "Quiz final",
      answered: (done, total) => `${done}/${total} répondues`,
      submit: "Valider mes réponses",
      answerAll: "Répondez à toutes les questions pour valider.",
      retry: "Recommencer le quiz",
      score: (good, total) => `${good}/${total}`,
      passedTitle: "Évaluation réussie",
      passedText: (pass) => `Vous avez atteint le seuil de ${pass} %. Relisez les explications, puis téléchargez votre attestation.`,
      failedTitle: "Encore un effort",
      failedText: (pass) => `Il faut au moins ${pass} % de bonnes réponses. Relisez les explications et les modules concernés, puis recommencez.`,
      correct: "Bonne réponse",
      incorrect: "Réponse incorrecte",
      goodAnswer: "Bonne réponse :",
      certificateTitle: "Attestation de fin de formation",
      certificateIntro: "Indiquez votre nom tel qu'il doit figurer sur l'attestation.",
      nameLabel: "Nom et prénom",
      namePlaceholder: "Ex. : Achta Mahamat",
      nameInvalid: "Indiquez votre nom en lettres latines (3 à 80 caractères).",
      download: "Télécharger l'attestation (PDF)",
      preparing: "Préparation…",
      certificateNote:
        "Attestation de suivi délivrée en ligne, sans compte ni contrôle d'identité : elle atteste la réussite du quiz, pas une certification officielle. Votre nom n'est envoyé nulle part.",
      practicalTitle: "Évaluation pratique et travaux pratiques",
      conclusionTitle: "Conclusion",
      trainerTitle: "Pour les formateurs",
      trainerIntro: "Méthodes d'animation, déroulé, éléments de correction et grille d'évaluation pour utiliser ce cours en atelier.",
      showTrainer: "Afficher le guide du formateur",
      hideTrainer: "Masquer le guide du formateur",
      pdf: {
        heading: ["ATTESTATION", "DE FIN DE FORMATION"],
        certifies: "Cette attestation est décernée à",
        followed: "POUR AVOIR SUIVI ET RÉUSSI LE PARCOURS DE FORMATION",
        domain: "Éducation aux médias et à l'information",
        duration: (value) => `Durée indicative : ${value}`,
        result: (good, total, percent) => `Évaluation finale réussie avec ${good}/${total} bonnes réponses (${percent} %).`,
        issued: (date) => `Délivrée le ${date}`,
        code: (value) => `Référence : ${value}`,
        note: "Attestation de suivi délivrée en ligne par SaoCheck, sans contrôle d'identité. Elle ne constitue pas une certification officielle.",
        referenceLabel: "RÉFÉRENCE",
        issuer: "SAOCHECK",
        issuerRole: "Éducation aux médias et à l'information",
      },
    },
    guide: {
      notFoundTitle: "Cours introuvable",
      notFoundText: "Ce cours n'existe pas ou n'est plus disponible.",
      backLabel: "Retour aux cours",
      otherGuides: "Autres cours",
      rows: { category: "Rubrique", parts: "Modules", reading: "Lecture", language: "Langue" },
      languageName: "Français",
      team: "Équipe SaoCheck",
      teamRole: "Éducation aux médias",
      socialLabel: (network) => `SaoCheck sur ${network}`,
      seeTeam: "Voir l'équipe éditoriale",
      allResources: "Tous les cours",
    },
  },
  en: {
    title: "Media literacy",
    heading: "Media and information literacy",
    categoriesLabel: "Sections",
    featured: "Featured",
    practicalGuide: "Micro-course",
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
    parcours: {
      sheetTitle: "Course sheet",
      sheet: { domain: "Field", level: "Level", duration: "Indicative duration", modality: "Format", language: "Language", audience: "Audience" },
      competenceTitle: "Overall skill",
      objectivesIntro: "By the end of this course, you will be able to:",
      programmeTitle: "Course programme",
      lessons: (count) => `${count} lesson${count > 1 ? "s" : ""}`,
      lessonLabel: (module, lesson) => `${module}.${lesson}`,
      keyPoint: "Key takeaway",
      evaluationTitle: "Final assessment",
      evaluationIntro: (questions, pass) =>
        `A ${questions}-question quiz to check what you have learnt. With at least ${pass}% correct answers, you can download your certificate of completion.`,
      quizTitle: "Final quiz",
      answered: (done, total) => `${done}/${total} answered`,
      submit: "Submit my answers",
      answerAll: "Answer every question to submit.",
      retry: "Retake the quiz",
      score: (good, total) => `${good}/${total}`,
      passedTitle: "Assessment passed",
      passedText: (pass) => `You reached the ${pass}% threshold. Read the explanations, then download your certificate.`,
      failedTitle: "Not quite there",
      failedText: (pass) => `You need at least ${pass}% correct answers. Read the explanations and the related modules, then try again.`,
      correct: "Correct",
      incorrect: "Incorrect",
      goodAnswer: "Correct answer:",
      certificateTitle: "Certificate of completion",
      certificateIntro: "Enter your name as it should appear on the certificate.",
      nameLabel: "Full name",
      namePlaceholder: "e.g. Achta Mahamat",
      nameInvalid: "Enter your name in Latin letters (3 to 80 characters).",
      download: "Download the certificate (PDF)",
      preparing: "Preparing…",
      certificateNote:
        "Certificate of attendance issued online, without an account or identity check: it confirms that you passed the quiz, not an official qualification. Your name is not sent anywhere.",
      practicalTitle: "Practical assessment and exercises",
      conclusionTitle: "Conclusion",
      trainerTitle: "For trainers",
      trainerIntro: "Facilitation methods, schedule, answer keys and marking grid to run this course in a workshop.",
      showTrainer: "Show the trainer's guide",
      hideTrainer: "Hide the trainer's guide",
      pdf: {
        heading: ["CERTIFICATE", "OF COMPLETION"],
        certifies: "This certificate is presented to",
        followed: "FOR COMPLETING AND PASSING THE COURSE",
        domain: "Media and information literacy",
        duration: (value) => `Indicative duration: ${value}`,
        result: (good, total, percent) => `Final assessment passed with ${good}/${total} correct answers (${percent}%).`,
        issued: (date) => `Issued on ${date}`,
        code: (value) => `Reference: ${value}`,
        note: "Certificate of attendance issued online by SaoCheck, without identity check. It is not an official qualification.",
        referenceLabel: "REFERENCE",
        issuer: "SAOCHECK",
        issuerRole: "Media and information literacy",
      },
    },
    guide: {
      notFoundTitle: "Course not found",
      notFoundText: "This course does not exist or is no longer available.",
      backLabel: "Back to the courses",
      otherGuides: "Other courses",
      rows: { category: "Section", parts: "Modules", reading: "Reading time", language: "Language" },
      languageName: "English",
      team: "SaoCheck team",
      teamRole: "Media literacy",
      socialLabel: (network) => `SaoCheck on ${network}`,
      seeTeam: "Meet the editorial team",
      allResources: "All courses",
    },
  },
  ar: {
    title: "التربية الإعلامية",
    heading: "التربية على وسائل الإعلام والمعلومات",
    categoriesLabel: "الأقسام",
    featured: "في الواجهة",
    practicalGuide: "دورة مصغّرة",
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
    parcours: {
      sheetTitle: "البطاقة التربوية",
      sheet: { domain: "المجال", level: "المستوى", duration: "المدة التقريبية", modality: "الصيغة", language: "اللغة", audience: "الفئة المستهدفة" },
      competenceTitle: "الكفاءة العامة المستهدفة",
      objectivesIntro: "في نهاية هذا التكوين، ستكون قادرًا على:",
      programmeTitle: "برنامج التكوين",
      lessons: (count) => `${count} دروس`,
      lessonLabel: (module, lesson) => `${module}.${lesson}`,
      keyPoint: "للتذكر",
      evaluationTitle: "التقييم النهائي",
      evaluationIntro: (questions, pass) =>
        `اختبار من ${questions} أسئلة للتحقق من مكتسباتك. إذا حصلت على ${pass}% على الأقل من الإجابات الصحيحة، يمكنك تحميل شهادة إتمام التكوين.`,
      quizTitle: "الاختبار النهائي",
      answered: (done, total) => `${done}/${total} تمت الإجابة`,
      submit: "تأكيد إجاباتي",
      answerAll: "أجب عن جميع الأسئلة للتأكيد.",
      retry: "إعادة الاختبار",
      score: (good, total) => `${good}/${total}`,
      passedTitle: "نجحت في التقييم",
      passedText: (pass) => `لقد بلغت عتبة ${pass}%. اقرأ التوضيحات ثم حمّل شهادتك.`,
      failedTitle: "حاول مرة أخرى",
      failedText: (pass) => `يلزم ${pass}% على الأقل من الإجابات الصحيحة. راجع التوضيحات والوحدات المعنية ثم أعد المحاولة.`,
      correct: "إجابة صحيحة",
      incorrect: "إجابة خاطئة",
      goodAnswer: "الإجابة الصحيحة:",
      certificateTitle: "شهادة إتمام التكوين",
      certificateIntro: "اكتب اسمك كما يجب أن يظهر على الشهادة (بالحروف اللاتينية).",
      nameLabel: "الاسم واللقب",
      namePlaceholder: "Achta Mahamat :مثال",
      nameInvalid: "اكتب اسمك بالحروف اللاتينية (من 3 إلى 80 حرفًا).",
      download: "تحميل الشهادة (PDF)",
      preparing: "جارٍ التحضير…",
      certificateNote: "شهادة متابعة تُمنح عبر الإنترنت دون حساب أو تحقق من الهوية: تثبت النجاح في الاختبار وليست شهادة رسمية. لا يُرسل اسمك إلى أي جهة.",
      practicalTitle: "التقييم التطبيقي والأعمال التطبيقية",
      conclusionTitle: "خاتمة",
      trainerTitle: "للمكوّنين",
      trainerIntro: "طرق التنشيط والسير وعناصر التصحيح وشبكة التقييم لاستخدام هذا الدرس في ورشة.",
      showTrainer: "عرض دليل المكوّن",
      hideTrainer: "إخفاء دليل المكوّن",
      pdf: {
        heading: ["CERTIFICATE", "OF COMPLETION"],
        certifies: "This certificate is presented to",
        followed: "FOR COMPLETING AND PASSING THE COURSE",
        domain: "Media and information literacy",
        duration: (value) => `Indicative duration: ${value}`,
        result: (good, total, percent) => `Final assessment passed with ${good}/${total} correct answers (${percent}%).`,
        issued: (date) => `Issued on ${date}`,
        code: (value) => `Reference: ${value}`,
        note: "Certificate of attendance issued online by SaoCheck, without identity check. It is not an official qualification.",
        referenceLabel: "REFERENCE",
        issuer: "SAOCHECK",
        issuerRole: "Media and information literacy",
      },
    },
    guide: {
      notFoundTitle: "الدورة غير موجودة",
      notFoundText: "هذه الدورة غير موجودة أو لم تعد متاحة.",
      backLabel: "العودة إلى الدورات",
      otherGuides: "دورات أخرى",
      rows: { category: "القسم", parts: "الوحدات", reading: "مدة القراءة", language: "اللغة" },
      languageName: "العربية",
      team: "فريق SaoCheck",
      teamRole: "التربية الإعلامية",
      socialLabel: (network) => `SaoCheck على ${network}`,
      seeTeam: "تعرّف على فريق التحرير",
      allResources: "جميع الدورات",
    },
  },
};
