import { ROUTES } from "../constants/editorial";
import type { Localized } from "../i18n/localized";

export type Faq = {
  question: string;
  answer: string;
  link?: { to: string; label: string };
};

// Questions fréquentes de l'accueil, dans chaque langue (même ordre et mêmes liens partout).
export const faqs: Localized<Faq[]> = {
  fr: [
    {
      question: "Comment choisissez-vous les informations à vérifier ?",
      answer:
        "Nous privilégions les affirmations qui présentent un fort potentiel de nuisance ou de confusion publique (santé, politique, sécurité, environnement) et celles qui sont devenues virales sur les réseaux sociaux ou largement diffusées dans les médias. Notre sélection s'appuie sur les signalements du public, les tendances en ligne et une veille médiatique constante. Nous veillons à ne pas vérifier uniquement des contenus d'une seule orientation politique ou idéologique.",
    },
    {
      question: "Quelle est votre méthodologie pour vérifier une information ?",
      answer:
        "Chaque vérification suit une démarche structurée : identification précise de l'affirmation, recherche de la source originale, recherche des preuves, croisement des sources, relecture éditoriale puis validation avant publication.",
      link: { to: ROUTES.methodologie, label: "Lire notre méthodologie" },
    },
    {
      question: "Comment développer mes compétences en éducation aux médias pour repérer la désinformation ?",
      answer:
        "L'espace Éducation aux médias (EMI) de SaoCheck propose des cours gratuits, à suivre à votre rythme : vérifier une information, une image, une vidéo ou une source, reconnaître les manipulations et se protéger en ligne. Chaque cours est découpé en modules, et votre progression est enregistrée sur votre appareil.",
      link: { to: ROUTES.education, label: "Découvrir les cours" },
    },
    {
      question: "SaoCheck est-il indépendant ?",
      answer:
        "SaoCheck est une initiative de WenakLabs. Aucun partenaire financier ou institutionnel ne peut imposer à SaoCheck la conclusion d'une vérification : les verdicts reposent sur les éléments de preuve analysés par l'équipe éditoriale.",
      link: { to: ROUTES.principes, label: "Lire nos principes" },
    },
    {
      question: "Que se passe-t-il si je soumets une information ?",
      answer:
        "Notre équipe examine votre signalement selon nos critères éditoriaux. La soumission d'une information ne garantit pas qu'elle fera l'objet d'une vérification.",
      link: { to: ROUTES.soumettre, label: "Soumettre une information" },
    },
    {
      question: "Comment signaler une erreur dans une vérification ?",
      answer:
        "Utilisez le formulaire « Signaler une erreur » en indiquant l'article concerné et, si possible, des sources vérifiables. Chaque signalement pertinent est examiné par l'équipe éditoriale ; si l'erreur est confirmée, une correction est publiée.",
      link: { to: ROUTES.signalerErreur, label: "Signaler une erreur" },
    },
  ],

  en: [
    {
      question: "How do you choose which information to check?",
      answer:
        "We prioritise claims that are likely to cause harm or public confusion (health, politics, security, environment) and those that have gone viral on social media or been widely reported. Our selection draws on reports from the public, online trends and constant media monitoring. We make sure we do not only check content from one political or ideological side.",
    },
    {
      question: "What is your methodology for checking information?",
      answer:
        "Every fact-check follows a structured process: precisely identifying the claim, finding the original source, looking for evidence, cross-checking sources, editorial review and sign-off before publication.",
      link: { to: ROUTES.methodologie, label: "Read our methodology" },
    },
    {
      question: "How can I build my media literacy skills to spot disinformation?",
      answer:
        "SaoCheck's media literacy space offers free, self-paced courses: checking a piece of information, an image, a video or a source, recognising manipulation and staying safe online. Each course is divided into modules, and your progress is saved on your device.",
      link: { to: ROUTES.education, label: "Explore the courses" },
    },
    {
      question: "Is SaoCheck independent?",
      answer:
        "SaoCheck is an initiative of WenakLabs. No financial or institutional partner can impose the conclusion of a fact-check on SaoCheck: verdicts are based on the evidence analysed by the editorial team.",
      link: { to: ROUTES.principes, label: "Read our principles" },
    },
    {
      question: "What happens if I submit information?",
      answer:
        "Our team reviews your report against our editorial criteria. Submitting information does not guarantee that it will be fact-checked.",
      link: { to: ROUTES.soumettre, label: "Submit information" },
    },
    {
      question: "How do I report an error in a fact-check?",
      answer:
        "Use the “Report an error” form, stating the article concerned and, where possible, verifiable sources. Every relevant report is reviewed by the editorial team; if the error is confirmed, a correction is published.",
      link: { to: ROUTES.signalerErreur, label: "Report an error" },
    },
  ],

  ar: [
    {
      question: "كيف تختارون المعلومات التي تتحققون منها؟",
      answer:
        "نعطي الأولوية للادعاءات التي قد تُلحق ضررًا كبيرًا أو تُحدث لبسًا لدى الجمهور (الصحة، السياسة، الأمن، البيئة)، وتلك التي انتشرت على نطاق واسع في شبكات التواصل الاجتماعي أو في وسائل الإعلام. ويستند اختيارنا إلى بلاغات الجمهور، واتجاهات النشر على الإنترنت، والرصد الإعلامي المستمر. ونحرص على ألّا نقتصر على التحقق من محتوى صادر عن توجّه سياسي أو فكري واحد.",
    },
    {
      question: "ما منهجيتكم في التحقق من المعلومة؟",
      answer:
        "يتبع كل تحقق مسارًا منظّمًا: تحديد الادعاء بدقة، والبحث عن المصدر الأصلي، والبحث عن الأدلة، ومقارنة المصادر، ثم المراجعة التحريرية والاعتماد قبل النشر.",
      link: { to: ROUTES.methodologie, label: "اقرأ منهجيتنا" },
    },
    {
      question: "كيف أطوّر مهاراتي في التربية الإعلامية لرصد التضليل؟",
      answer:
        "يقدّم فضاء التربية على وسائل الإعلام في SaoCheck دورات مجانية تتابعها بإيقاعك: التحقق من معلومة أو صورة أو مقطع فيديو أو مصدر، والتعرّف على أساليب التلاعب، وحماية نفسك على الإنترنت. تنقسم كل دورة إلى وحدات، ويُحفظ تقدّمك على جهازك.",
      link: { to: ROUTES.education, label: "اكتشف الدورات" },
    },
    {
      question: "هل SaoCheck مستقلة؟",
      answer:
        "SaoCheck مبادرة من WenakLabs. ولا يمكن لأي شريك مالي أو مؤسسي أن يفرض على SaoCheck نتيجة أي تحقق: فالأحكام تستند إلى الأدلة التي يحلّلها فريق التحرير.",
      link: { to: ROUTES.principes, label: "اقرأ مبادئنا" },
    },
    {
      question: "ماذا يحدث عندما أرسل معلومة؟",
      answer: "يدرس فريقنا بلاغك وفق معاييرنا التحريرية. ولا يضمن إرسال المعلومة أن تخضع للتحقق.",
      link: { to: ROUTES.soumettre, label: "أرسل معلومة" },
    },
    {
      question: "كيف أبلّغ عن خطأ في تحقق منشور؟",
      answer:
        "استخدم نموذج «الإبلاغ عن خطأ» مع ذكر المقال المعني، وإن أمكن مصادر يمكن التحقق منها. يدرس فريق التحرير كل بلاغ وجيه، وإذا تأكّد الخطأ يُنشر تصحيح.",
      link: { to: ROUTES.signalerErreur, label: "الإبلاغ عن خطأ" },
    },
  ],
};
