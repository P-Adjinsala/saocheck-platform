import { ROUTES } from "../../constants/editorial";
import type { Localized } from "../../i18n/localized";

// Textes : cahier de contenu, « SaoCheck et WenakLabs » et page « Organisation éditoriale ».
// TODO : ajouter une présentation de WenakLabs (statut, mission, rôle) une fois le texte fourni.

type Card = { icon: string; title: string; text: string };

export type WenaklabsContent = {
  title: string;
  subtitle: string;
  introTitle: string;
  introParas: string[];
  controlTitle: string;
  control: Card[];
  organisationTitle: string;
  organisationSubtitle: string;
  /** Les descriptions de chaque niveau sont rédigées à partir des pages Équipe et Méthodologie. */
  flow: { name: string; text: string }[];
  links: { label: string; to: string }[];
};

export const wenaklabsContent: Localized<WenaklabsContent> = {
  fr: {
    title: "SaoCheck, une initiative de WenakLabs",
    subtitle: "Une relation assumée publiquement, avec un processus éditorial dédié à la vérification des faits.",
    introTitle: "Une initiative portée par WenakLabs",
    introParas: [
      "SaoCheck est une initiative de WenakLabs, un hub d'innovation numérique engagé dans le développement des usages et solutions numériques au Tchad.",
      "Dans le cadre de ses activités, WenakLabs porte SaoCheck, une initiative consacrée à la vérification des faits, à la lutte contre la désinformation et à l'éducation aux médias et à l'information.",
      "Cette relation organisationnelle est publiquement assumée : SaoCheck bénéficie de l'environnement institutionnel et opérationnel de WenakLabs, tout en disposant d'un cadre éditorial propre pour ses activités de vérification des faits.",
    ],
    controlTitle: "Contrôle éditorial",
    control: [
      {
        icon: "edit_note",
        title: "Un processus éditorial dédié",
        text: "SaoCheck dispose d'un processus éditorial dédié à la production et à la validation de ses contenus de fact-checking.",
      },
      {
        icon: "balance",
        title: "Des verdicts fondés sur les preuves",
        text: "Les décisions relatives aux conclusions et aux verdicts des vérifications sont fondées sur les éléments de preuve recueillis et analysés dans le cadre de ce processus éditorial.",
      },
    ],
    organisationTitle: "Organisation éditoriale",
    organisationSubtitle: "Chaque vérification passe par plusieurs niveaux de responsabilité avant sa publication.",
    flow: [
      { name: "WenakLabs", text: "Porte l'initiative et son environnement institutionnel." },
      { name: "SaoCheck", text: "Dispose d'un cadre éditorial propre." },
      { name: "Fact-checker", text: "Recherche les preuves et vérifie l'affirmation." },
      { name: "Éditeur", text: "Relit et valide la vérification." },
      { name: "Rédacteur en chef", text: "Garantit la rigueur et l'indépendance éditoriale." },
      { name: "Publication", text: "Mise en ligne de la vérification, avec ses sources." },
    ],
    links: [
      { label: "Nos principes", to: ROUTES.principes },
      { label: "Financement et transparence", to: ROUTES.financement },
      { label: "Équipe éditoriale", to: ROUTES.equipe },
    ],
  },
  en: {
    title: "SaoCheck, an initiative of WenakLabs",
    subtitle: "A relationship we are open about, with an editorial process dedicated to fact-checking.",
    introTitle: "An initiative run by WenakLabs",
    introParas: [
      "SaoCheck is an initiative of WenakLabs, a digital innovation hub committed to developing digital practices and solutions in Chad.",
      "As part of its activities, WenakLabs runs SaoCheck, an initiative dedicated to fact-checking, countering disinformation and media and information literacy.",
      "We are open about this organisational relationship: SaoCheck benefits from WenakLabs' institutional and operational framework, while having its own editorial framework for its fact-checking work.",
    ],
    controlTitle: "Editorial control",
    control: [
      {
        icon: "edit_note",
        title: "A dedicated editorial process",
        text: "SaoCheck has an editorial process dedicated to producing and approving its fact-checking content.",
      },
      {
        icon: "balance",
        title: "Evidence-based verdicts",
        text: "Decisions on the conclusions and verdicts of fact-checks are based on the evidence gathered and analysed through this editorial process.",
      },
    ],
    organisationTitle: "Editorial organisation",
    organisationSubtitle: "Every fact-check goes through several levels of responsibility before publication.",
    flow: [
      { name: "WenakLabs", text: "Runs the initiative and provides its institutional framework." },
      { name: "SaoCheck", text: "Has its own editorial framework." },
      { name: "Fact-checker", text: "Looks for evidence and checks the claim." },
      { name: "Editor", text: "Reviews and approves the fact-check." },
      { name: "Editor-in-chief", text: "Guarantees rigour and editorial independence." },
      { name: "Publication", text: "The fact-check goes online, with its sources." },
    ],
    links: [
      { label: "Our principles", to: ROUTES.principes },
      { label: "Funding and transparency", to: ROUTES.financement },
      { label: "Editorial team", to: ROUTES.equipe },
    ],
  },
  ar: {
    title: "SaoCheck، مبادرة من WenakLabs",
    subtitle: "علاقة معلنة للجمهور، مع مسار تحريري مخصّص للتحقق من الأخبار.",
    introTitle: "مبادرة تحتضنها WenakLabs",
    introParas: [
      "SaoCheck مبادرة من WenakLabs، وهي مركز للابتكار الرقمي يعمل على تطوير الاستخدامات والحلول الرقمية في تشاد.",
      "وفي إطار أنشطتها، تحتضن WenakLabs مبادرة SaoCheck المكرّسة للتحقق من الأخبار، ومكافحة التضليل، والتربية على وسائل الإعلام والمعلومات.",
      "وهذه العلاقة التنظيمية معلنة للجمهور: إذ تستفيد SaoCheck من الإطار المؤسسي والتشغيلي لـWenakLabs، مع امتلاكها إطارًا تحريريًا خاصًا بأنشطة التحقق من الأخبار.",
    ],
    controlTitle: "الرقابة التحريرية",
    control: [
      {
        icon: "edit_note",
        title: "مسار تحريري مخصّص",
        text: "تمتلك SaoCheck مسارًا تحريريًا مخصّصًا لإنتاج محتويات التحقق من الأخبار واعتمادها.",
      },
      {
        icon: "balance",
        title: "أحكام قائمة على الأدلة",
        text: "تستند القرارات المتعلقة باستنتاجات التحققات وأحكامها إلى الأدلة التي تُجمع وتُحلَّل في إطار هذا المسار التحريري.",
      },
    ],
    organisationTitle: "التنظيم التحريري",
    organisationSubtitle: "يمرّ كل تحقق بعدة مستويات من المسؤولية قبل نشره.",
    flow: [
      { name: "WenakLabs", text: "تحتضن المبادرة وتوفّر إطارها المؤسسي." },
      { name: "SaoCheck", text: "تمتلك إطارًا تحريريًا خاصًا بها." },
      { name: "مدقق المعلومات", text: "يبحث عن الأدلة ويتحقق من الادعاء." },
      { name: "المحرّر", text: "يراجع التحقق ويعتمده." },
      { name: "رئيس التحرير", text: "يضمن الدقة والاستقلالية التحريرية." },
      { name: "النشر", text: "يُنشر التحقق على الإنترنت مع مصادره." },
    ],
    links: [
      { label: "مبادئنا", to: ROUTES.principes },
      { label: "التمويل والشفافية", to: ROUTES.financement },
      { label: "فريق التحرير", to: ROUTES.equipe },
    ],
  },
};
