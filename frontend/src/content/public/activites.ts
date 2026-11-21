import type { Localized } from "../../i18n/localized";

// Pages « Nos activités » et « Détail d'une activité ». Les catégories viennent de data/activities.ts.

type LinkCard = { title: string; text: string };

export type ActivitesContent = {
  title: string;
  eyebrow: string;
  intro: string;
  activityCount: (count: number) => string;
  comingSoon: string;
  inviteTitle: string;
  inviteText: string;
  contactCta: string;
  figuresLabel: string;
  figuresTitle: string;
  figuresText: string;
  seeVerifications: string;
  figures: { categories: string; courses: string; themes: string };
  collaborateLabel: string;
  collaborateEyebrow: string;
  collaborateTitle: string;
  collaborateText: string;
  topicCard: LinkCard;
  partnershipText: string;
  partnershipCta: string;
  pressCard: LinkCard;
  /** Section « Témoignages » (pages des activités). */
  testimonials: {
    pill: string;
    title: string;
    titleMuted: string;
    intro: string;
    emptyText: string;
    cta: string;
  };
  detail: {
    notFoundTitle: string;
    notFoundText: string;
    backLabel: string;
    itemsLabel: (category: string) => string;
    emptyTitle: string;
    emptyText: string;
    othersTitle: string;
  };
};

export const activitesContent: Localized<ActivitesContent> = {
  fr: {
    title: "Nos activités",
    eyebrow: "Ce que nous faisons",
    intro:
      "Au-delà des vérifications, SaoCheck agit auprès du public et des organisations pour renforcer l'esprit critique et l'accès à une information de qualité.",
    activityCount: (count) => `${count} activité${count > 1 ? "s" : ""}`,
    comingSoon: "Bientôt disponible",
    inviteTitle: "Une formation, une collaboration ?",
    inviteText: "Parlez-nous de votre organisation et de vos besoins.",
    contactCta: "Nous contacter",
    figuresLabel: "Nos activités en chiffres",
    figuresTitle: "Chaque chiffre compte",
    figuresText: "Des cours, des thématiques et des activités pour mieux s'informer et agir face à la désinformation.",
    seeVerifications: "Voir les vérifications",
    figures: { categories: "Catégories d'activités", courses: "Cours EMI", themes: "Thématiques couvertes" },
    collaborateLabel: "Collaborer avec SaoCheck",
    collaborateEyebrow: "Collaborer",
    collaborateTitle: "Ensemble, renforçons l'accès à une information fiable",
    collaborateText: "Institutions, médias, organisations et citoyens : il existe plusieurs façons de participer.",
    topicCard: { title: "Proposer un sujet", text: "Un thème mérite l'attention de l'équipe éditoriale." },
    partnershipText: "Proposez un partenariat, une formation ou une action de sensibilisation avec SaoCheck.",
    partnershipCta: "Proposer un partenariat",
    pressCard: { title: "Presse & partenariats", text: "Journalistes, médias et institutions : écrivez-nous." },
    testimonials: {
      pill: "Témoignages",
      title: "Ils ont participé à nos activités",
      titleMuted: "et partagent leur expérience",
      intro: "Journalistes, étudiants, enseignants, élèves : ce qu'ils retiennent de nos formations et de nos séances.",
      emptyText:
        "Vous avez participé à une formation ou à une séance de sensibilisation SaoCheck ? Votre retour nous aide à améliorer nos activités et pourra être publié ici, avec votre accord.",
      cta: "Partager mon expérience",
    },
    detail: {
      notFoundTitle: "Activité introuvable",
      notFoundText: "Cette page n'existe pas ou n'est plus disponible.",
      backLabel: "Retour aux activités",
      itemsLabel: (category) => `Activités : ${category}`,
      emptyTitle: "Les activités de cette catégorie seront publiées prochainement.",
      emptyText: "Vous souhaitez organiser une activité avec SaoCheck ? Parlez-nous de votre projet.",
      othersTitle: "Nos autres activités",
    },
  },
  en: {
    title: "Our activities",
    eyebrow: "What we do",
    intro:
      "Beyond fact-checking, SaoCheck works with the public and with organisations to strengthen critical thinking and access to quality information.",
    activityCount: (count) => `${count} ${count === 1 ? "activity" : "activities"}`,
    comingSoon: "Coming soon",
    inviteTitle: "Training or a collaboration?",
    inviteText: "Tell us about your organisation and your needs.",
    contactCta: "Contact us",
    figuresLabel: "Our activities in figures",
    figuresTitle: "Every figure counts",
    figuresText: "Courses, topics and activities to help people stay better informed and take action against disinformation.",
    seeVerifications: "See the fact-checks",
    figures: { categories: "Activity categories", courses: "Media literacy courses", themes: "Topics covered" },
    collaborateLabel: "Work with SaoCheck",
    collaborateEyebrow: "Collaborate",
    collaborateTitle: "Together, let's improve access to reliable information",
    collaborateText: "Institutions, media, organisations and citizens: there are several ways to take part.",
    topicCard: { title: "Suggest a topic", text: "A subject deserves the editorial team's attention." },
    partnershipText: "Propose a partnership, a training course or an awareness-raising activity with SaoCheck.",
    partnershipCta: "Propose a partnership",
    pressCard: { title: "Press & partnerships", text: "Journalists, media and institutions: write to us." },
    testimonials: {
      pill: "Testimonials",
      title: "They took part in our activities",
      titleMuted: "and share their experience",
      intro: "Journalists, students, teachers, pupils: what they take away from our training and sessions.",
      emptyText:
        "Did you attend a SaoCheck training or awareness session? Your feedback helps us improve our activities and may be published here, with your consent.",
      cta: "Share my experience",
    },
    detail: {
      notFoundTitle: "Activity not found",
      notFoundText: "This page does not exist or is no longer available.",
      backLabel: "Back to activities",
      itemsLabel: (category) => `Activities: ${category}`,
      emptyTitle: "Activities in this category will be published soon.",
      emptyText: "Would you like to organise an activity with SaoCheck? Tell us about your project.",
      othersTitle: "Our other activities",
    },
  },
  ar: {
    title: "أنشطتنا",
    eyebrow: "ما نقوم به",
    intro: "إلى جانب التحقق من الأخبار، تعمل SaoCheck مع الجمهور والمنظمات لتعزيز التفكير النقدي والوصول إلى معلومات ذات جودة.",
    activityCount: (count) => `عدد الأنشطة: ${count}`,
    comingSoon: "قريبًا",
    inviteTitle: "تدريب أو تعاون؟",
    inviteText: "حدّثنا عن منظمتك واحتياجاتك.",
    contactCta: "تواصل معنا",
    figuresLabel: "أنشطتنا بالأرقام",
    figuresTitle: "لكل رقم أهميته",
    figuresText: "دورات ومواضيع وأنشطة لنستعلم بشكل أفضل ونتصدّى للتضليل.",
    seeVerifications: "اطّلع على التحققات",
    figures: { categories: "فئات الأنشطة", courses: "دورات التربية الإعلامية", themes: "مواضيع مشمولة" },
    collaborateLabel: "تعاون مع SaoCheck",
    collaborateEyebrow: "تعاون",
    collaborateTitle: "معًا، لنعزّز الوصول إلى معلومات موثوقة",
    collaborateText: "مؤسسات ووسائل إعلام ومنظمات ومواطنون: هناك طرق عدّة للمشاركة.",
    topicCard: { title: "اقترح موضوعًا", text: "موضوع يستحق اهتمام فريق التحرير." },
    partnershipText: "اقترح شراكة أو تدريبًا أو نشاطًا توعويًا مع SaoCheck.",
    partnershipCta: "اقترح شراكة",
    pressCard: { title: "الصحافة والشراكات", text: "صحفيون ووسائل إعلام ومؤسسات: راسلونا." },
    testimonials: {
      pill: "شهادات",
      title: "شاركوا في أنشطتنا",
      titleMuted: "ويروون تجربتهم",
      intro: "صحفيون وطلاب ومعلمون وتلاميذ: ما يحتفظون به من دوراتنا وجلساتنا.",
      emptyText:
        "هل شاركت في دورة تدريبية أو جلسة توعية مع SaoCheck؟ تساعدنا ملاحظاتك على تحسين أنشطتنا، ويمكن نشرها هنا بموافقتك.",
      cta: "شارك تجربتك",
    },
    detail: {
      notFoundTitle: "النشاط غير موجود",
      notFoundText: "هذه الصفحة غير موجودة أو لم تعد متاحة.",
      backLabel: "العودة إلى الأنشطة",
      itemsLabel: (category) => `الأنشطة: ${category}`,
      emptyTitle: "ستُنشر أنشطة هذه الفئة قريبًا.",
      emptyText: "هل ترغب في تنظيم نشاط مع SaoCheck؟ حدّثنا عن مشروعك.",
      othersTitle: "أنشطتنا الأخرى",
    },
  },
};
