import type { Localized } from "../../i18n/localized";

// Page « Proposer un sujet » (rubrique Participez).

export type ProposerSujetContent = {
  title: string;
  eyebrow: string;
  headingStrong: string;
  headingRest: string;
  intro: string;
  /** Exemples de sujets, pour aider à formuler une proposition (même ordre que les icônes de la page). */
  examples: [string, string, string];
  redirectBefore: string;
  redirectLink: string;
  redirectAfter: string;
  success: string;
  topic: string;
  topicPlaceholder: string;
  reason: string;
  links: string;
  linksPlaceholder: string;
  contactLegend: string;
  name: string;
  email: string;
  privacyNote: string;
  send: string;
};

export const proposerSujetContent: Localized<ProposerSujetContent> = {
  fr: {
    title: "Proposer un sujet",
    eyebrow: "Nourrir notre travail éditorial",
    headingStrong: "Proposez",
    headingRest: " un sujet à l'équipe",
    intro:
      "Un sujet vous semble mériter l'attention de l'équipe de SaoCheck : une question d'intérêt public, une rumeur qui revient, un thème sur lequel vous manquez d'informations fiables ? Proposez-le-nous.",
    examples: [
      "Une rumeur qui revient régulièrement",
      "Une question d'intérêt public mal documentée",
      "Un thème sur lequel les informations fiables manquent",
    ],
    redirectBefore: "Pour transmettre une information précise à vérifier, utilisez plutôt ",
    redirectLink: "Soumettre une information",
    redirectAfter: ".",
    success:
      "Merci pour votre proposition. Elle sera examinée par l'équipe éditoriale. La proposition d'un sujet ne garantit pas qu'il fera l'objet d'une vérification ou d'un contenu.",
    topic: "Sujet proposé",
    topicPlaceholder: "En quelques mots",
    reason: "Pourquoi ce sujet est-il important ?",
    links: "Liens ou sources utiles",
    linksPlaceholder: "Un lien par ligne",
    contactLegend: "Vos coordonnées (facultatif, si vous souhaitez être recontacté)",
    name: "Nom",
    email: "Adresse e-mail",
    privacyNote: "Vos informations servent uniquement à traiter votre proposition.",
    send: "Envoyer ma proposition",
  },
  en: {
    title: "Suggest a topic",
    eyebrow: "Help shape our editorial work",
    headingStrong: "Suggest",
    headingRest: " a topic to the team",
    intro:
      "Is there a subject you think deserves the SaoCheck team's attention: a question of public interest, a recurring rumour, a topic on which you lack reliable information? Suggest it to us.",
    examples: [
      "A rumour that keeps coming back",
      "A poorly documented question of public interest",
      "A topic where reliable information is lacking",
    ],
    redirectBefore: "To send us a specific piece of information to check, please use ",
    redirectLink: "Submit a claim",
    redirectAfter: " instead.",
    success:
      "Thank you for your suggestion. It will be reviewed by the editorial team. Suggesting a topic does not guarantee that it will be fact-checked or covered.",
    topic: "Suggested topic",
    topicPlaceholder: "In a few words",
    reason: "Why is this topic important?",
    links: "Useful links or sources",
    linksPlaceholder: "One link per line",
    contactLegend: "Your contact details (optional, if you would like us to get back to you)",
    name: "Name",
    email: "Email address",
    privacyNote: "Your information is used only to handle your suggestion.",
    send: "Send my suggestion",
  },
  ar: {
    title: "اقترح موضوعًا",
    eyebrow: "أسهم في عملنا التحريري",
    headingStrong: "اقترح",
    headingRest: " موضوعًا على الفريق",
    intro:
      "هل ترى أن موضوعًا ما يستحق اهتمام فريق SaoCheck: سؤال ذو مصلحة عامة، أو إشاعة تتكرّر، أو موضوع تفتقر فيه إلى معلومات موثوقة؟ اقترحه علينا.",
    examples: ["إشاعة تتكرّر باستمرار", "سؤال ذو مصلحة عامة غير موثّق بما يكفي", "موضوع تنقصه المعلومات الموثوقة"],
    redirectBefore: "لإرسال معلومة محدّدة للتحقق منها، استخدم بالأحرى ",
    redirectLink: "أرسل معلومة",
    redirectAfter: ".",
    success: "شكرًا على اقتراحك. سيدرسه فريق التحرير. ولا يضمن اقتراح موضوع ما أن يخضع للتحقق أو أن يُنتج حوله محتوى.",
    topic: "الموضوع المقترح",
    topicPlaceholder: "في بضع كلمات",
    reason: "لماذا يُعدّ هذا الموضوع مهمًا؟",
    links: "روابط أو مصادر مفيدة",
    linksPlaceholder: "رابط واحد في كل سطر",
    contactLegend: "بيانات الاتصال بك (اختيارية، إذا رغبت في أن نتواصل معك)",
    name: "الاسم",
    email: "البريد الإلكتروني",
    privacyNote: "تُستخدم معلوماتك فقط لمعالجة اقتراحك.",
    send: "أرسل اقتراحي",
  },
};
