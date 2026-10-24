import type { ContentBlock } from "../../components/public/ContentPageLayout";
import { ROUTES } from "../../constants/editorial";
import type { Localized } from "../../i18n/localized";

// Texte rédigé à partir du cahier (activités, indépendance éditoriale, financement).
// À faire valider par SaoCheck et WenakLabs avant publication.

export type PresseContent = {
  title: string;
  intro: string[];
  blocks: ContentBlock[];
  noteBefore: string;
  noteSubmit: string;
  noteOr: string;
  noteError: string;
  noteAfter: string;
};

export const presseContent: Localized<PresseContent> = {
  fr: {
    title: "Presse & partenariats",
    intro: [
      "Cette page s'adresse aux journalistes, aux médias, aux institutions et aux organisations qui souhaitent échanger avec SaoCheck ou collaborer avec nous.",
    ],
    blocks: [
      {
        title: "Presse et médias",
        paras: [
          "Journalistes et médias peuvent nous contacter pour une question sur une vérification, notre méthodologie, nos sources ou notre fonctionnement éditorial.",
          "Vous pouvez consulter à tout moment notre méthodologie, nos verdicts, nos principes et notre politique de correction, publiés sur ce site.",
        ],
        cta: { label: "Contacter l'équipe éditoriale", to: `${ROUTES.contact}?motif=editorial` },
      },
      {
        title: "Partenariats",
        paras: [
          "SaoCheck, une initiative de WenakLabs, collabore avec des institutions, des organisations et des médias dans le cadre d'activités de formation, de sensibilisation, de campagnes et de projets liés à la vérification des faits, à la lutte contre la désinformation et à l'éducation aux médias et à l'information.",
          "Si votre organisation souhaite proposer une collaboration, décrivez-nous votre projet et vos objectifs.",
        ],
        cta: { label: "Proposer un partenariat", to: `${ROUTES.contact}?motif=partenariat` },
      },
      {
        title: "Nos partenaires ne déterminent pas nos verdicts",
        highlight: "Aucun partenaire financier ou institutionnel ne peut imposer à SaoCheck la conclusion d'une vérification.",
        paras: [
          "Un partenariat peut soutenir une activité, un programme ou un projet, mais il ne donne aucun droit d'intervenir dans la décision éditoriale. Notre indépendance éditoriale et nos sources de financement sont détaillées sur nos pages dédiées.",
        ],
      },
    ],
    noteBefore: "Pour une information à vérifier ou une erreur à signaler, utilisez plutôt ",
    noteSubmit: "Soumettre une information",
    noteOr: " ou ",
    noteError: "Signaler une erreur",
    noteAfter: ".",
  },
  en: {
    title: "Press & partnerships",
    intro: [
      "This page is for journalists, media outlets, institutions and organisations who would like to talk to SaoCheck or work with us.",
    ],
    blocks: [
      {
        title: "Press and media",
        paras: [
          "Journalists and media outlets can contact us with questions about a fact-check, our methodology, our sources or how our newsroom works.",
          "Our methodology, verdicts, principles and corrections policy are published on this website and can be consulted at any time.",
        ],
        cta: { label: "Contact the editorial team", to: `${ROUTES.contact}?motif=editorial` },
      },
      {
        title: "Partnerships",
        paras: [
          "SaoCheck, an initiative of WenakLabs, works with institutions, organisations and media outlets on training, awareness-raising, campaigns and projects related to fact-checking, countering disinformation and media and information literacy.",
          "If your organisation would like to propose a collaboration, tell us about your project and your goals.",
        ],
        cta: { label: "Propose a partnership", to: `${ROUTES.contact}?motif=partenariat` },
      },
      {
        title: "Our partners do not decide our verdicts",
        highlight: "No financial or institutional partner can impose the conclusion of a fact-check on SaoCheck.",
        paras: [
          "A partnership may support an activity, programme or project, but it gives no right to intervene in editorial decisions. Our editorial independence and our sources of funding are set out in detail on the dedicated pages.",
        ],
      },
    ],
    noteBefore: "To send us something to check or to report an error, please use ",
    noteSubmit: "Submit a claim",
    noteOr: " or ",
    noteError: "Report an error",
    noteAfter: " instead.",
  },
  ar: {
    title: "الصحافة والشراكات",
    intro: ["هذه الصفحة موجّهة إلى الصحفيين ووسائل الإعلام والمؤسسات والمنظمات الراغبة في التواصل مع SaoCheck أو التعاون معنا."],
    blocks: [
      {
        title: "الصحافة ووسائل الإعلام",
        paras: [
          "يمكن للصحفيين ووسائل الإعلام التواصل معنا بشأن سؤال يتعلق بتحقق ما، أو بمنهجيتنا، أو بمصادرنا، أو بطريقة عملنا التحريري.",
          "ويمكنكم في أي وقت الاطلاع على منهجيتنا وأحكامنا ومبادئنا وسياسة التصحيح الخاصة بنا، المنشورة على هذا الموقع.",
        ],
        cta: { label: "تواصل مع فريق التحرير", to: `${ROUTES.contact}?motif=editorial` },
      },
      {
        title: "الشراكات",
        paras: [
          "تتعاون SaoCheck، مبادرة WenakLabs، مع مؤسسات ومنظمات ووسائل إعلام في إطار أنشطة التدريب والتوعية والحملات والمشاريع المتعلقة بالتحقق من الأخبار، ومكافحة التضليل، والتربية على وسائل الإعلام والمعلومات.",
          "إذا رغبت منظمتك في اقتراح تعاون، حدّثنا عن مشروعك وأهدافك.",
        ],
        cta: { label: "اقترح شراكة", to: `${ROUTES.contact}?motif=partenariat` },
      },
      {
        title: "شركاؤنا لا يحدّدون أحكامنا",
        highlight: "لا يمكن لأي شريك مالي أو مؤسسي أن يفرض على SaoCheck نتيجة أي تحقق.",
        paras: [
          "قد تدعم الشراكة نشاطًا أو برنامجًا أو مشروعًا، لكنها لا تمنح أي حق في التدخّل في القرار التحريري. وتُفصَّل استقلاليتنا التحريرية ومصادر تمويلنا في الصفحات المخصّصة لذلك.",
        ],
      },
    ],
    noteBefore: "لإرسال معلومة للتحقق منها أو للإبلاغ عن خطأ، استخدم بالأحرى ",
    noteSubmit: "أرسل معلومة",
    noteOr: " أو ",
    noteError: "الإبلاغ عن خطأ",
    noteAfter: ".",
  },
};
