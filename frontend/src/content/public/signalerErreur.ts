import { ROUTES } from "../../constants/editorial";
import type { Localized } from "../../i18n/localized";

// Page « Signaler une erreur ». Les natures de problème sont alignées sur
// « Que pouvons-nous corriger ? » de la Politique de correction.

export const PROBLEM_TYPES = [
  "erreur-factuelle",
  "chiffres-donnees",
  "attribution",
  "lien-reference",
  "information-omise",
  "contexte",
  "verdict",
  "autre",
] as const;
export type ProblemType = (typeof PROBLEM_TYPES)[number];

export type SignalerErreurContent = {
  title: string;
  reviewNote: string;
  socialLabel: (network: string) => string;
  rights: (year: number) => string;
  intro: string;
  successText: string;
  successLink: string;
  error: string;
  articleUrl: string;
  problemType: string;
  problemPlaceholder: string;
  problems: Record<ProblemType, string>;
  explanation: string;
  explanationPlaceholder: string;
  source: string;
  sourcePlaceholder: string;
  name: string;
  email: string;
  privacyNote: string;
  submitPrompt: string;
  submitLink: string;
  send: string;
  usefulLinks: { label: string; to: string }[];
};

export const signalerErreurContent: Localized<SignalerErreurContent> = {
  fr: {
    title: "Signaler une erreur",
    reviewNote: "Chaque signalement pertinent est examiné par un membre de l'équipe éditoriale.",
    socialLabel: (network) => `SaoCheck sur ${network}`,
    rights: (year) => `© ${year} SaoCheck, une initiative de WenakLabs.`,
    intro:
      "Vous pensez qu'une vérification publiée par SaoCheck contient une erreur ? Indiquez-nous laquelle, avec des sources publiques et vérifiables lorsque c'est possible.",
    successText:
      "Merci pour votre signalement. Il sera examiné par l'équipe éditoriale. Recevoir une contestation ne signifie pas automatiquement que l'article sera modifié : la décision repose sur l'examen des éléments de preuve.",
    successLink: "Notre politique de correction",
    error: "L'envoi du signalement a échoué. Vérifiez votre connexion et réessayez.",
    articleUrl: "Adresse (URL) de l'article concerné",
    problemType: "Nature du problème",
    problemPlaceholder: "Choisir la nature du problème",
    problems: {
      "erreur-factuelle": "Erreur factuelle",
      "chiffres-donnees": "Erreur dans les chiffres ou les données",
      attribution: "Erreur d'attribution",
      "lien-reference": "Lien ou référence erroné",
      "information-omise": "Information importante omise",
      contexte: "Erreur de contexte",
      verdict: "Erreur susceptible d'affecter le verdict",
      autre: "Autre",
    },
    explanation: "Explication",
    explanationPlaceholder: "Quelle est l'erreur ? Qu'est-ce qui permet de l'établir ?",
    source: "Source permettant de vérifier",
    sourcePlaceholder: "Lien ou référence d'un document public",
    name: "Nom (facultatif)",
    email: "E-mail (facultatif)",
    privacyNote: "Vos coordonnées servent uniquement à vous recontacter.",
    submitPrompt: "Une information à vérifier ?",
    submitLink: "Soumettre",
    send: "Envoyer",
    usefulLinks: [
      { label: "Politique de correction", to: ROUTES.politiqueCorrection },
      { label: "Corrections publiées", to: ROUTES.corrections },
      { label: "Nous contacter", to: ROUTES.contact },
    ],
  },
  en: {
    title: "Report an error",
    reviewNote: "Every relevant report is reviewed by a member of the editorial team.",
    socialLabel: (network) => `SaoCheck on ${network}`,
    rights: (year) => `© ${year} SaoCheck, an initiative of WenakLabs.`,
    intro:
      "Do you think a fact-check published by SaoCheck contains an error? Tell us what it is, with public and verifiable sources wherever possible.",
    successText:
      "Thank you for your report. It will be reviewed by the editorial team. Receiving a challenge does not automatically mean the article will be changed: the decision is based on an examination of the evidence.",
    successLink: "Our corrections policy",
    error: "Your report could not be sent. Check your connection and try again.",
    articleUrl: "Address (URL) of the article concerned",
    problemType: "Type of problem",
    problemPlaceholder: "Choose the type of problem",
    problems: {
      "erreur-factuelle": "Factual error",
      "chiffres-donnees": "Error in figures or data",
      attribution: "Attribution error",
      "lien-reference": "Incorrect link or reference",
      "information-omise": "Important information left out",
      contexte: "Error of context",
      verdict: "Error that may affect the verdict",
      autre: "Other",
    },
    explanation: "Explanation",
    explanationPlaceholder: "What is the error? What establishes it?",
    source: "Source that allows it to be checked",
    sourcePlaceholder: "Link to or reference of a public document",
    name: "Name (optional)",
    email: "Email (optional)",
    privacyNote: "Your contact details are used only to get back to you.",
    submitPrompt: "Something to check?",
    submitLink: "Submit",
    send: "Send",
    usefulLinks: [
      { label: "Corrections policy", to: ROUTES.politiqueCorrection },
      { label: "Published corrections", to: ROUTES.corrections },
      { label: "Contact us", to: ROUTES.contact },
    ],
  },
  ar: {
    title: "الإبلاغ عن خطأ",
    reviewNote: "يدرس عضو من فريق التحرير كل بلاغ وجيه.",
    socialLabel: (network) => `SaoCheck على ${network}`,
    rights: (year) => `© ${year} SaoCheck، مبادرة من WenakLabs.`,
    intro: "هل تعتقد أن تحققًا نشرته SaoCheck يتضمّن خطأً؟ أخبرنا به، مع مصادر علنية يمكن التحقق منها كلما أمكن.",
    successText: "شكرًا على بلاغك. سيدرسه فريق التحرير. ولا يعني تلقّي اعتراض تلقائيًا أن المقال سيُعدَّل: فالقرار يستند إلى دراسة الأدلة.",
    successLink: "سياسة التصحيح الخاصة بنا",
    error: "تعذّر إرسال البلاغ. تحقّق من اتصالك وأعد المحاولة.",
    articleUrl: "رابط (URL) المقال المعني",
    problemType: "طبيعة المشكلة",
    problemPlaceholder: "اختر طبيعة المشكلة",
    problems: {
      "erreur-factuelle": "خطأ واقعي",
      "chiffres-donnees": "خطأ في الأرقام أو البيانات",
      attribution: "خطأ في نسبة القول",
      "lien-reference": "رابط أو مرجع خاطئ",
      "information-omise": "معلومة مهمة أُغفلت",
      contexte: "خطأ في السياق",
      verdict: "خطأ قد يؤثّر في الحكم",
      autre: "غير ذلك",
    },
    explanation: "الشرح",
    explanationPlaceholder: "ما الخطأ؟ وما الذي يُثبته؟",
    source: "مصدر يتيح التحقق",
    sourcePlaceholder: "رابط وثيقة علنية أو مرجعها",
    name: "الاسم (اختياري)",
    email: "البريد الإلكتروني (اختياري)",
    privacyNote: "تُستخدم بيانات الاتصال بك فقط للتواصل معك.",
    submitPrompt: "هل لديك معلومة للتحقق منها؟",
    submitLink: "أرسلها",
    send: "إرسال",
    usefulLinks: [
      { label: "سياسة التصحيح", to: ROUTES.politiqueCorrection },
      { label: "التصحيحات المنشورة", to: ROUTES.corrections },
      { label: "تواصل معنا", to: ROUTES.contact },
    ],
  },
};
