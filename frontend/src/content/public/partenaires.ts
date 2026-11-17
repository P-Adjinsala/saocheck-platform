import type { Localized } from "../../i18n/localized";

// Page « Partenaires ». La liste se renseigne dans data/partners.ts, uniquement avec des partenaires validés
// (cahier, sections 26.2 et 55).

type CardText = { title: string; text: string };

export type PartenairesContent = {
  title: string;
  subtitle: string;
  listTitle: string;
  photosTitle: string;
  listSubtitle: string;
  emptyTitle: string;
  emptyText: string;
  proposeCta: string;
  domainsTitle: string;
  domainsSubtitle: string;
  independenceEyebrow: string;
  independenceTitle: string;
  independenceText: string;
  fundingCta: string;
  proposeCard: CardText;
  pressCard: CardText;
};

export const partenairesContent: Localized<PartenairesContent> = {
  fr: {
    title: "Partenaires",
    subtitle: "SaoCheck travaille avec des institutions, des organisations et des médias, dans le respect de son indépendance éditoriale.",
    listTitle: "Nos partenaires",
    photosTitle: "Nos collaborations en images",
    listSubtitle: "Institutions, organisations et médias qui collaborent avec SaoCheck, une initiative de WenakLabs.",
    emptyTitle: "La liste de nos partenaires sera publiée prochainement.",
    emptyText: "Vous souhaitez collaborer avec SaoCheck ? Parlez-nous de votre organisation et de votre projet.",
    proposeCta: "Proposer un partenariat",
    domainsTitle: "Domaines de collaboration",
    domainsSubtitle: "Nous collaborons dans le cadre d'activités de formation, de sensibilisation, de campagnes et de projets.",
    independenceEyebrow: "Indépendance éditoriale",
    independenceTitle: "Nos partenaires ne déterminent pas nos verdicts",
    independenceText:
      "Aucun partenaire financier ou institutionnel ne peut imposer à SaoCheck la conclusion d'une vérification. Un partenariat peut soutenir une activité, un programme ou un projet, mais il ne donne aucun droit d'intervenir dans la décision éditoriale.",
    fundingCta: "Financement et transparence",
    proposeCard: {
      title: "Proposer un partenariat",
      text: "Institution, organisation ou média : décrivez-nous votre projet et vos objectifs.",
    },
    pressCard: {
      title: "Presse et partenariats",
      text: "Journalistes, médias et institutions : toutes les informations pour nous contacter.",
    },
  },
  en: {
    title: "Partners",
    subtitle: "SaoCheck works with institutions, organisations and media outlets, while upholding its editorial independence.",
    listTitle: "Our partners",
    photosTitle: "Our collaborations in pictures",
    listSubtitle: "Institutions, organisations and media outlets that work with SaoCheck, an initiative of WenakLabs.",
    emptyTitle: "Our list of partners will be published soon.",
    emptyText: "Would you like to work with SaoCheck? Tell us about your organisation and your project.",
    proposeCta: "Propose a partnership",
    domainsTitle: "Areas of collaboration",
    domainsSubtitle: "We collaborate on training, awareness-raising, campaigns and projects.",
    independenceEyebrow: "Editorial independence",
    independenceTitle: "Our partners do not decide our verdicts",
    independenceText:
      "No financial or institutional partner can impose the conclusion of a fact-check on SaoCheck. A partnership may support an activity, programme or project, but it gives no right to intervene in editorial decisions.",
    fundingCta: "Funding and transparency",
    proposeCard: {
      title: "Propose a partnership",
      text: "Institution, organisation or media outlet: tell us about your project and your goals.",
    },
    pressCard: {
      title: "Press and partnerships",
      text: "Journalists, media and institutions: everything you need to get in touch.",
    },
  },
  ar: {
    title: "الشركاء",
    subtitle: "تعمل SaoCheck مع مؤسسات ومنظمات ووسائل إعلام، مع احترام استقلاليتها التحريرية.",
    listTitle: "شركاؤنا",
    photosTitle: "تعاوننا بالصور",
    listSubtitle: "مؤسسات ومنظمات ووسائل إعلام تتعاون مع SaoCheck، مبادرة WenakLabs.",
    emptyTitle: "ستُنشر قائمة شركائنا قريبًا.",
    emptyText: "هل ترغب في التعاون مع SaoCheck؟ حدّثنا عن منظمتك ومشروعك.",
    proposeCta: "اقترح شراكة",
    domainsTitle: "مجالات التعاون",
    domainsSubtitle: "نتعاون في إطار أنشطة التدريب والتوعية والحملات والمشاريع.",
    independenceEyebrow: "الاستقلالية التحريرية",
    independenceTitle: "شركاؤنا لا يحدّدون أحكامنا",
    independenceText:
      "لا يمكن لأي شريك مالي أو مؤسسي أن يفرض على SaoCheck نتيجة أي تحقق. فالشراكة قد تدعم نشاطًا أو برنامجًا أو مشروعًا، لكنها لا تمنح أي حق في التدخّل في القرار التحريري.",
    fundingCta: "التمويل والشفافية",
    proposeCard: {
      title: "اقترح شراكة",
      text: "مؤسسة أو منظمة أو وسيلة إعلام: حدّثنا عن مشروعك وأهدافك.",
    },
    pressCard: {
      title: "الصحافة والشراكات",
      text: "صحفيون ووسائل إعلام ومؤسسات: كل المعلومات اللازمة للتواصل معنا.",
    },
  },
};
