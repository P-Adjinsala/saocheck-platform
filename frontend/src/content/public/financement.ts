import type { Localized } from "../../i18n/localized";

// Texte : cahier de contenu, page « Financement et transparence ».
// ATTENTION : la liste des partenaires doit être vérifiée sur les contrats et communications
// officielles avant publication (cahier, sections 26.2 et 55).

type Card = { icon: string; title: string; text: string };

export type FinancementContent = {
  title: string;
  subtitle: string;
  commitmentTitle: string;
  commitmentText: string;
  commitments: Card[];
  wenaklabsTitle: string;
  wenaklabsParas: string[];
  wenaklabsCta: string;
  partnersTitle: string;
  partnersSubtitle: string;
  partners: string[];
  partnersNote: string;
  projectEyebrow: string;
  projectTitle: string;
  projectParas: string[];
  independenceTitle: string;
  independenceHighlight: string;
  noRightsIntro: string;
  noRights: string[];
  independenceText: string;
  disclosureTitle: string;
  disclosureSubtitle: string;
  disclosures: string[];
  disclosureNote: string;
  structureTitle: string;
  structureSubtitle: string;
  chain: string[];
  structureTextBefore: string;
  structureLink: string;
  structureTextAfter: string;
  contactTitle: string;
  contactSubtitle: string;
  contactCard: { title: string; text: string };
  errorCard: { title: string; text: string };
};

export const financementContent: Localized<FinancementContent> = {
  fr: {
    title: "Financement et transparence",
    subtitle: "Notre soutien, nos partenaires et les garanties mises en place pour préserver notre indépendance éditoriale.",
    commitmentTitle: "Notre engagement en matière de transparence",
    commitmentText:
      "SaoCheck considère que la transparence financière et organisationnelle est essentielle à la confiance du public. Cette page présente nos principales sources de soutien et explique les garanties mises en place pour préserver notre indépendance éditoriale.",
    commitments: [
      {
        icon: "visibility",
        title: "Transparence",
        text: "La transparence financière et organisationnelle est essentielle à la confiance du public.",
      },
      {
        icon: "hub",
        title: "Une initiative de WenakLabs",
        text: "Le fonctionnement de SaoCheck est soutenu dans le cadre des activités et partenariats portés par WenakLabs.",
      },
      {
        icon: "shield",
        title: "Indépendance garantie",
        text: "Des garanties précises préservent l'indépendance éditoriale de nos vérifications.",
      },
    ],
    wenaklabsTitle: "SaoCheck et WenakLabs",
    wenaklabsParas: [
      "SaoCheck n'est pas une organisation juridiquement distincte de WenakLabs. Il s'agit d'une initiative portée par WenakLabs, qui assure son environnement institutionnel et opérationnel.",
      "Le fonctionnement éditorial de SaoCheck repose néanmoins sur des principes spécifiques au fact-checking et sur un processus de vérification visant à garantir que les conclusions publiées reposent sur les éléments de preuve disponibles.",
    ],
    wenaklabsCta: "SaoCheck et WenakLabs",
    partnersTitle: "Nos partenariats et soutiens",
    partnersSubtitle:
      "Au cours de ses activités, SaoCheck a bénéficié, à travers WenakLabs et dans le cadre de différents projets, de collaborations ou de soutiens de partenaires institutionnels et techniques.",
    partners: [
      "Organisation internationale de la Francophonie (OIF)",
      "Délégation de l'Union européenne au Tchad",
      "ACRA",
      "FHI 360, dans le cadre du projet soutenu par USAID",
    ],
    partnersNote:
      "Ainsi que d'autres partenaires intervenant ponctuellement dans le cadre d'activités de sensibilisation, de formation, de lutte contre la désinformation et d'accès à une information de qualité.",
    projectEyebrow: "Projet",
    projectTitle: "Projet de jumelages francophones",
    projectParas: [
      "SaoCheck a notamment participé au Projet de jumelages entre initiatives francophones de lutte contre les désordres de l'information, soutenu par l'Organisation internationale de la Francophonie.",
      "Ce type de programme vise notamment à renforcer les capacités des initiatives francophones travaillant sur la vérification des faits, l'éducation aux médias et à l'information, l'OSINT et la lutte contre les désordres informationnels.",
    ],
    independenceTitle: "Les partenaires ne déterminent pas nos verdicts",
    independenceHighlight: "Aucun partenaire financier ou institutionnel ne peut imposer à SaoCheck la conclusion d'une vérification.",
    noRightsIntro: "Les partenaires peuvent soutenir une activité, un programme ou un projet, mais ce soutien ne leur donne pas le droit :",
    noRights: [
      "de choisir le verdict d'une vérification",
      "de modifier les éléments de preuve présentés",
      "de demander la suppression d'une vérification pour des raisons liées à son verdict",
      "d'imposer une conclusion éditoriale",
      "d'intervenir dans le processus de décision éditoriale",
    ],
    independenceText:
      "Les conclusions de nos fact-checks sont déterminées à partir des éléments de preuve analysés par l'équipe éditoriale. Cette séparation entre soutien financier et décision éditoriale est fondamentale pour préserver la crédibilité du travail de fact-checking.",
    disclosureTitle: "Transparence sur nos financements",
    disclosureSubtitle: "Pour chaque projet ou activité bénéficiant d'un financement spécifique, SaoCheck s'efforce d'indiquer :",
    disclosures: [
      "le nom du partenaire ou bailleur",
      "le nom du projet ou programme",
      "la période de mise en œuvre",
      "l'objet général du financement",
      "lorsque cela est pertinent, les activités concernées",
    ],
    disclosureNote:
      "Nous veillerons à actualiser régulièrement cette page afin que les informations présentées correspondent à notre situation réelle.",
    structureTitle: "Notre structure organisationnelle",
    structureSubtitle:
      "Le fonctionnement de SaoCheck s'inscrit dans l'organisation de WenakLabs. Sur le plan éditorial, le processus de publication repose sur plusieurs niveaux de responsabilité.",
    chain: ["Fact-checker", "Éditeur", "Rédacteur en chef", "Publication"],
    structureTextBefore:
      "Chaque niveau contribue à garantir la qualité, la cohérence et la rigueur des contenus avant leur mise en ligne. Les personnes occupant des responsabilités éditoriales importantes sont présentées dans la page ",
    structureLink: "Équipe éditoriale",
    structureTextAfter: ".",
    contactTitle: "Nous contacter",
    contactSubtitle:
      "Une question sur une vérification, une source, une erreur, notre méthodologie, notre financement ou notre fonctionnement éditorial ?",
    contactCard: { title: "Page Contact", text: "Écrivez à l'équipe SaoCheck." },
    errorCard: { title: "Signaler une erreur", text: "Un contenu publié contient une erreur ? Indiquez-la-nous." },
  },

  en: {
    title: "Funding and transparency",
    subtitle: "Our support, our partners and the safeguards in place to protect our editorial independence.",
    commitmentTitle: "Our commitment to transparency",
    commitmentText:
      "SaoCheck believes that financial and organisational transparency is essential to public trust. This page sets out our main sources of support and explains the safeguards in place to protect our editorial independence.",
    commitments: [
      {
        icon: "visibility",
        title: "Transparency",
        text: "Financial and organisational transparency is essential to public trust.",
      },
      {
        icon: "hub",
        title: "An initiative of WenakLabs",
        text: "SaoCheck's work is supported through the activities and partnerships run by WenakLabs.",
      },
      {
        icon: "shield",
        title: "Guaranteed independence",
        text: "Specific safeguards protect the editorial independence of our fact-checks.",
      },
    ],
    wenaklabsTitle: "SaoCheck and WenakLabs",
    wenaklabsParas: [
      "SaoCheck is not a legally separate organisation from WenakLabs. It is an initiative run by WenakLabs, which provides its institutional and operational framework.",
      "SaoCheck's editorial work is nonetheless based on principles specific to fact-checking and on a verification process designed to ensure that the conclusions published are based on the available evidence.",
    ],
    wenaklabsCta: "SaoCheck and WenakLabs",
    partnersTitle: "Our partnerships and support",
    partnersSubtitle:
      "In the course of its activities, SaoCheck has benefited, through WenakLabs and as part of various projects, from collaboration with or support from institutional and technical partners.",
    partners: [
      "International Organisation of La Francophonie (OIF)",
      "Delegation of the European Union to Chad",
      "ACRA",
      "FHI 360, as part of the project supported by USAID",
    ],
    partnersNote:
      "As well as other partners involved from time to time in awareness-raising, training, counter-disinformation and access-to-quality-information activities.",
    projectEyebrow: "Project",
    projectTitle: "French-speaking twinning project",
    projectParas: [
      "In particular, SaoCheck took part in the Twinning project between French-speaking initiatives fighting information disorder, supported by the International Organisation of La Francophonie.",
      "Programmes of this kind aim in particular to strengthen the capacity of French-speaking initiatives working on fact-checking, media and information literacy, OSINT and the fight against information disorder.",
    ],
    independenceTitle: "Partners do not decide our verdicts",
    independenceHighlight: "No financial or institutional partner can impose the conclusion of a fact-check on SaoCheck.",
    noRightsIntro: "Partners may support an activity, programme or project, but this support does not give them the right to:",
    noRights: [
      "choose the verdict of a fact-check",
      "alter the evidence presented",
      "ask for a fact-check to be removed for reasons related to its verdict",
      "impose an editorial conclusion",
      "intervene in the editorial decision-making process",
    ],
    independenceText:
      "The conclusions of our fact-checks are based on the evidence analysed by the editorial team. This separation between financial support and editorial decisions is fundamental to the credibility of fact-checking work.",
    disclosureTitle: "Transparency about our funding",
    disclosureSubtitle: "For each project or activity that receives specific funding, SaoCheck strives to state:",
    disclosures: [
      "the name of the partner or donor",
      "the name of the project or programme",
      "the implementation period",
      "the general purpose of the funding",
      "where relevant, the activities concerned",
    ],
    disclosureNote: "We will update this page regularly so that the information presented reflects our actual situation.",
    structureTitle: "Our organisational structure",
    structureSubtitle:
      "SaoCheck operates within the WenakLabs organisation. Editorially, the publication process relies on several levels of responsibility.",
    chain: ["Fact-checker", "Editor", "Editor-in-chief", "Publication"],
    structureTextBefore:
      "Each level helps ensure the quality, consistency and rigour of content before it goes online. The people with significant editorial responsibilities are introduced on the ",
    structureLink: "Editorial team",
    structureTextAfter: " page.",
    contactTitle: "Contact us",
    contactSubtitle: "A question about a fact-check, a source, an error, our methodology, our funding or how our newsroom works?",
    contactCard: { title: "Contact page", text: "Write to the SaoCheck team." },
    errorCard: { title: "Report an error", text: "Does published content contain an error? Let us know." },
  },

  ar: {
    title: "التمويل والشفافية",
    subtitle: "الدعم الذي نتلقّاه، وشركاؤنا، والضمانات المعتمدة للحفاظ على استقلاليتنا التحريرية.",
    commitmentTitle: "التزامنا بالشفافية",
    commitmentText:
      "ترى SaoCheck أن الشفافية المالية والتنظيمية أساسية لثقة الجمهور. وتعرض هذه الصفحة أهم مصادر الدعم التي نتلقّاها، وتشرح الضمانات المعتمدة للحفاظ على استقلاليتنا التحريرية.",
    commitments: [
      { icon: "visibility", title: "الشفافية", text: "الشفافية المالية والتنظيمية أساسية لثقة الجمهور." },
      { icon: "hub", title: "مبادرة من WenakLabs", text: "يُدعَم عمل SaoCheck في إطار الأنشطة والشراكات التي تقودها WenakLabs." },
      { icon: "shield", title: "استقلالية مضمونة", text: "ضمانات محدّدة تحمي الاستقلالية التحريرية لتحققاتنا." },
    ],
    wenaklabsTitle: "SaoCheck وWenakLabs",
    wenaklabsParas: [
      "SaoCheck ليست منظمة منفصلة قانونيًا عن WenakLabs، بل هي مبادرة تحتضنها WenakLabs وتوفّر لها إطارها المؤسسي والتشغيلي.",
      "ومع ذلك، يقوم العمل التحريري لـSaoCheck على مبادئ خاصة بالتحقق من الأخبار، وعلى مسار تحقق يهدف إلى ضمان أن تستند الاستنتاجات المنشورة إلى الأدلة المتاحة.",
    ],
    wenaklabsCta: "SaoCheck وWenakLabs",
    partnersTitle: "شراكاتنا والدعم الذي نتلقّاه",
    partnersSubtitle:
      "خلال أنشطتها، استفادت SaoCheck، عبر WenakLabs وفي إطار مشاريع مختلفة، من التعاون مع شركاء مؤسسيين وتقنيين أو من دعمهم.",
    partners: [
      "المنظمة الدولية للفرنكوفونية (OIF)",
      "بعثة الاتحاد الأوروبي في تشاد",
      "ACRA",
      "FHI 360، في إطار المشروع المدعوم من الوكالة الأمريكية للتنمية الدولية (USAID)",
    ],
    partnersNote: "إضافة إلى شركاء آخرين يشاركون بشكل ظرفي في أنشطة التوعية والتدريب ومكافحة التضليل وتعزيز الوصول إلى معلومات ذات جودة.",
    projectEyebrow: "مشروع",
    projectTitle: "مشروع التوأمة الفرنكوفونية",
    projectParas: [
      "شاركت SaoCheck على وجه الخصوص في مشروع التوأمة بين المبادرات الفرنكوفونية لمكافحة اضطرابات المعلومات، المدعوم من المنظمة الدولية للفرنكوفونية.",
      "وتهدف برامج من هذا النوع خصوصًا إلى تعزيز قدرات المبادرات الفرنكوفونية العاملة في مجالات التحقق من الأخبار، والتربية على وسائل الإعلام والمعلومات، والاستخبارات مفتوحة المصدر (OSINT)، ومكافحة اضطرابات المعلومات.",
    ],
    independenceTitle: "الشركاء لا يحدّدون أحكامنا",
    independenceHighlight: "لا يمكن لأي شريك مالي أو مؤسسي أن يفرض على SaoCheck نتيجة أي تحقق.",
    noRightsIntro: "يمكن للشركاء دعم نشاط أو برنامج أو مشروع، لكن هذا الدعم لا يمنحهم الحق في:",
    noRights: [
      "اختيار حكم أي تحقق",
      "تعديل الأدلة المعروضة",
      "طلب حذف تحقق لأسباب تتعلق بحكمه",
      "فرض استنتاج تحريري",
      "التدخّل في مسار اتخاذ القرار التحريري",
    ],
    independenceText:
      "تُحدَّد استنتاجات تحققاتنا انطلاقًا من الأدلة التي يحلّلها فريق التحرير. وهذا الفصل بين الدعم المالي والقرار التحريري أساسي للحفاظ على مصداقية عمل التحقق من الأخبار.",
    disclosureTitle: "الشفافية بشأن تمويلنا",
    disclosureSubtitle: "لكل مشروع أو نشاط يحظى بتمويل خاص، تسعى SaoCheck إلى ذكر:",
    disclosures: [
      "اسم الشريك أو الجهة المانحة",
      "اسم المشروع أو البرنامج",
      "فترة التنفيذ",
      "الغرض العام من التمويل",
      "الأنشطة المعنية، عند الاقتضاء",
    ],
    disclosureNote: "سنحرص على تحديث هذه الصفحة بانتظام حتى تتطابق المعلومات المعروضة مع وضعنا الفعلي.",
    structureTitle: "هيكلنا التنظيمي",
    structureSubtitle: "يندرج عمل SaoCheck ضمن تنظيم WenakLabs. وعلى الصعيد التحريري، يقوم مسار النشر على عدة مستويات من المسؤولية.",
    chain: ["مدقق المعلومات", "المحرّر", "رئيس التحرير", "النشر"],
    structureTextBefore:
      "يُسهم كل مستوى في ضمان جودة المحتويات واتّساقها ودقتها قبل نشرها. ويُقدَّم الأشخاص الذين يتولّون مسؤوليات تحريرية مهمة في صفحة ",
    structureLink: "فريق التحرير",
    structureTextAfter: ".",
    contactTitle: "تواصل معنا",
    contactSubtitle: "هل لديك سؤال عن تحقق أو مصدر أو خطأ أو منهجيتنا أو تمويلنا أو طريقة عملنا التحريري؟",
    contactCard: { title: "صفحة الاتصال", text: "راسل فريق SaoCheck." },
    errorCard: { title: "الإبلاغ عن خطأ", text: "هل يتضمّن محتوى منشور خطأً؟ أخبرنا به." },
  },
};
