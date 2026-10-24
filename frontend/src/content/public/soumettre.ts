import type { Localized } from "../../i18n/localized";

// Page « Soumettre une information » (cahier, sections 40 et 41).

/** Plateformes proposées par le cahier (section 40). La valeur envoyée au serveur ne dépend pas de la langue. */
export const PLATFORMS = ["facebook", "whatsapp", "tiktok", "x", "instagram", "youtube", "site-web", "autre"] as const;
export type Platform = (typeof PLATFORMS)[number];

type Step = { title: string; text: string };

export type SoumettreContent = {
  title: string;
  eyebrow: string;
  headingStrong: string;
  headingRest: string;
  intro: string;
  /** Étapes de traitement (même ordre que les icônes de la page). */
  steps: [Step, Step, Step];
  disclaimer: string;
  success: string;
  submitAnother: string;
  seeVerifications: string;
  errorBefore: string;
  errorLink: string;
  errorAfter: string;
  fileTooBig: (name: string, maxMb: number) => string;
  tooManyFiles: (max: number) => string;
  missingContent: string;
  name: string;
  namePlaceholder: string;
  email: string;
  emailPlaceholder: string;
  phone: string;
  url: string;
  platform: string;
  platformPlaceholder: string;
  platforms: Record<Platform, string>;
  date: string;
  claim: string;
  claimPlaceholder: string;
  reason: string;
  extra: string;
  files: string;
  filesHint: (maxFiles: number, maxMb: number) => string;
  dropzone: string;
  fileTypes: string;
  fileSize: (mb: string) => string;
  removeFile: (name: string) => string;
  consent: string;
  send: string;
  errorPrompt: string;
  errorPageLink: string;
};

export const soumettreContent: Localized<SoumettreContent> = {
  fr: {
    title: "Soumettre une information",
    eyebrow: "Nous aider à vérifier",
    headingStrong: "Soumettez",
    headingRest: " une information à vérifier",
    intro:
      "Vous avez reçu une information dont vous doutez ? Transmettez-la à l'équipe SaoCheck : elle sera examinée selon nos critères éditoriaux.",
    steps: [
      { title: "Vous nous transmettez l'information", text: "Un lien, un texte ou une capture d'écran suffisent." },
      { title: "L'équipe l'examine", text: "Elle est étudiée selon nos critères éditoriaux et leur intérêt public." },
      { title: "Une vérification peut être publiée", text: "Si l'information est vérifiable et que nos ressources le permettent." },
    ],
    disclaimer:
      "La soumission d'une information ne garantit pas qu'elle fera l'objet d'une vérification. SaoCheck sélectionne les affirmations selon ses critères éditoriaux, leur intérêt public, leur caractère vérifiable et les ressources disponibles.",
    success:
      "Merci pour votre signalement. Votre demande sera examinée par l'équipe de SaoCheck. La soumission d'une information ne garantit pas qu'elle fera nécessairement l'objet d'un fact-check.",
    submitAnother: "Soumettre une autre information",
    seeVerifications: "Voir les vérifications",
    errorBefore: "L'envoi a échoué. Vérifiez votre connexion et réessayez. Si le problème persiste, utilisez la page ",
    errorLink: "Contact",
    errorAfter: ".",
    fileTooBig: (name, maxMb) => `Le fichier « ${name} » dépasse ${maxMb} Mo.`,
    tooManyFiles: (max) => `Vous pouvez joindre au maximum ${max} fichiers.`,
    missingContent: "Indiquez au moins un lien, le texte de l'affirmation, ou joignez un fichier.",
    name: "Nom et prénom",
    namePlaceholder: "Votre nom",
    email: "Adresse e-mail",
    emailPlaceholder: "vous@exemple.com",
    phone: "Téléphone",
    url: "Lien vers la publication",
    platform: "Plateforme",
    platformPlaceholder: "Choisir...",
    platforms: {
      facebook: "Facebook",
      whatsapp: "WhatsApp",
      tiktok: "TikTok",
      x: "X",
      instagram: "Instagram",
      youtube: "YouTube",
      "site-web": "Site web",
      autre: "Autre",
    },
    date: "Date approximative",
    claim: "Affirmation à vérifier",
    claimPlaceholder: "Que dit exactement cette information ?",
    reason: "Pourquoi pensez-vous que cette information est douteuse ?",
    extra: "Autres informations utiles",
    files: "Fichier ou capture d'écran",
    filesHint: (maxFiles, maxMb) => `(jusqu'à ${maxFiles} fichiers, ${maxMb} Mo chacun)`,
    dropzone: "Glissez vos fichiers ici ou cliquez pour les choisir",
    fileTypes: "Images, PDF ou vidéos",
    fileSize: (mb) => `${mb} Mo`,
    removeFile: (name) => `Retirer ${name}`,
    consent: "J'accepte que SaoCheck utilise les informations transmises dans le cadre de son travail de vérification.",
    send: "Envoyer ma soumission",
    errorPrompt: "Vous pensez qu'une de nos vérifications contient une erreur ?",
    errorPageLink: "Signaler une erreur",
  },
  en: {
    title: "Submit a claim",
    eyebrow: "Help us check",
    headingStrong: "Submit",
    headingRest: " something for us to check",
    intro:
      "Have you received information you have doubts about? Send it to the SaoCheck team: it will be reviewed against our editorial criteria.",
    steps: [
      { title: "You send us the information", text: "A link, some text or a screenshot is enough." },
      { title: "The team reviews it", text: "It is assessed against our editorial criteria and its public interest." },
      { title: "A fact-check may be published", text: "If the information can be checked and our resources allow it." },
    ],
    disclaimer:
      "Submitting information does not guarantee that it will be fact-checked. SaoCheck selects claims according to its editorial criteria, their public interest, whether they can be verified and the resources available.",
    success:
      "Thank you for your report. Your request will be reviewed by the SaoCheck team. Submitting information does not guarantee that it will necessarily be fact-checked.",
    submitAnother: "Submit something else",
    seeVerifications: "See the fact-checks",
    errorBefore: "Sending failed. Check your connection and try again. If the problem persists, please use the ",
    errorLink: "Contact",
    errorAfter: " page.",
    fileTooBig: (name, maxMb) => `The file “${name}” is larger than ${maxMb} MB.`,
    tooManyFiles: (max) => `You can attach up to ${max} files.`,
    missingContent: "Please provide at least a link, the text of the claim, or attach a file.",
    name: "Full name",
    namePlaceholder: "Your name",
    email: "Email address",
    emailPlaceholder: "you@example.com",
    phone: "Telephone",
    url: "Link to the post",
    platform: "Platform",
    platformPlaceholder: "Choose...",
    platforms: {
      facebook: "Facebook",
      whatsapp: "WhatsApp",
      tiktok: "TikTok",
      x: "X",
      instagram: "Instagram",
      youtube: "YouTube",
      "site-web": "Website",
      autre: "Other",
    },
    date: "Approximate date",
    claim: "Claim to check",
    claimPlaceholder: "What exactly does this information say?",
    reason: "Why do you think this information is doubtful?",
    extra: "Other useful information",
    files: "File or screenshot",
    filesHint: (maxFiles, maxMb) => `(up to ${maxFiles} files, ${maxMb} MB each)`,
    dropzone: "Drag your files here or click to choose them",
    fileTypes: "Images, PDFs or videos",
    fileSize: (mb) => `${mb} MB`,
    removeFile: (name) => `Remove ${name}`,
    consent: "I agree that SaoCheck may use the information I send as part of its fact-checking work.",
    send: "Send my submission",
    errorPrompt: "Do you think one of our fact-checks contains an error?",
    errorPageLink: "Report an error",
  },
  ar: {
    title: "أرسل معلومة",
    eyebrow: "ساعدنا على التحقق",
    headingStrong: "أرسل",
    headingRest: " معلومة للتحقق منها",
    intro: "هل وصلتك معلومة تشكّ فيها؟ أرسلها إلى فريق SaoCheck: سيدرسها وفق معاييرنا التحريرية.",
    steps: [
      { title: "ترسل إلينا المعلومة", text: "يكفي رابط أو نص أو لقطة شاشة." },
      { title: "يدرسها الفريق", text: "تُدرس وفق معاييرنا التحريرية ومدى أهميتها للمصلحة العامة." },
      { title: "قد يُنشر تحقق", text: "إذا كانت المعلومة قابلة للتحقق وسمحت مواردنا بذلك." },
    ],
    disclaimer:
      "لا يضمن إرسال المعلومة أن تخضع للتحقق. إذ تختار SaoCheck الادعاءات وفق معاييرها التحريرية، ومدى أهميتها للمصلحة العامة، وقابليتها للتحقق، والموارد المتاحة.",
    success: "شكرًا على بلاغك. سيدرس فريق SaoCheck طلبك. ولا يضمن إرسال المعلومة أن تخضع بالضرورة لعملية تحقق.",
    submitAnother: "أرسل معلومة أخرى",
    seeVerifications: "اطّلع على التحققات",
    errorBefore: "تعذّر الإرسال. تحقّق من اتصالك وأعد المحاولة. وإذا استمرّت المشكلة، استخدم صفحة ",
    errorLink: "اتصل بنا",
    errorAfter: ".",
    fileTooBig: (name, maxMb) => `يتجاوز الملف «${name}» ‏${maxMb} ميغابايت.`,
    tooManyFiles: (max) => `يمكنك إرفاق ${max} ملفات كحدّ أقصى.`,
    missingContent: "اذكر على الأقل رابطًا أو نص الادعاء، أو أرفق ملفًا.",
    name: "الاسم واللقب",
    namePlaceholder: "اسمك",
    email: "البريد الإلكتروني",
    emailPlaceholder: "you@example.com",
    phone: "الهاتف",
    url: "رابط المنشور",
    platform: "المنصة",
    platformPlaceholder: "اختر...",
    platforms: {
      facebook: "Facebook",
      whatsapp: "WhatsApp",
      tiktok: "TikTok",
      x: "X",
      instagram: "Instagram",
      youtube: "YouTube",
      "site-web": "موقع إلكتروني",
      autre: "غير ذلك",
    },
    date: "التاريخ التقريبي",
    claim: "الادعاء المطلوب التحقق منه",
    claimPlaceholder: "ماذا تقول هذه المعلومة بالضبط؟",
    reason: "لماذا تعتقد أن هذه المعلومة مشكوك فيها؟",
    extra: "معلومات مفيدة أخرى",
    files: "ملف أو لقطة شاشة",
    filesHint: (maxFiles, maxMb) => `(حتى ${maxFiles} ملفات، ${maxMb} ميغابايت لكل ملف)`,
    dropzone: "اسحب ملفاتك إلى هنا أو انقر لاختيارها",
    fileTypes: "صور أو ملفات PDF أو مقاطع فيديو",
    fileSize: (mb) => `${mb} ميغابايت`,
    removeFile: (name) => `إزالة ${name}`,
    consent: "أوافق على أن تستخدم SaoCheck المعلومات المُرسلة في إطار عملها في التحقق.",
    send: "أرسل طلبي",
    errorPrompt: "هل تعتقد أن أحد تحققاتنا يتضمّن خطأً؟",
    errorPageLink: "الإبلاغ عن خطأ",
  },
};
