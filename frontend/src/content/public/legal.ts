import type { ContentBlock } from "../../components/public/ContentPageLayout";
import { ROUTES } from "../../constants/editorial";
import { legalInfo } from "../../data/legalInfo";
import { useFormatDate, useLocalized, type Localized } from "../../i18n/localized";

/*
 * Pages « Mentions légales » et « Politique de confidentialité ».
 * Les informations variables viennent de data/legalInfo.ts : les champs vides ne sont pas affichés.
 * Textes à faire relire par un juriste avant publication, dans chaque langue.
 */

/** Informations légales déjà résolues dans la langue du visiteur (adresse, durée, date formatée). */
export type LegalDetails = {
  publisherName: string;
  legalForm: string;
  registration: string;
  address: string;
  email: string;
  phone: string;
  publicationDirector: string;
  hostName: string;
  hostAddress: string;
  hostWebsite: string;
  dataContactEmail: string;
  retention: string;
  lastUpdated: string;
};

type LegalPage = { title: string; intro?: string[]; buildBlocks: (info: LegalDetails) => ContentBlock[] };

export type LegalContent = { mentions: LegalPage; privacy: LegalPage };

/** Garde uniquement les lignes dont la valeur est renseignée. */
const lines = (entries: [string, string][]): string[] => entries.filter(([, value]) => value).map(([label, value]) => `${label}${value}`);

export const legalContent: Localized<LegalContent> = {
  fr: {
    mentions: {
      title: "Mentions légales",
      buildBlocks: (info) => {
        const blocks: ContentBlock[] = [
          {
            title: "Éditeur du site",
            paras: ["Le site SaoCheck est édité dans le cadre des activités de WenakLabs."],
            list: {
              items: lines([
                ["Nom : ", `${info.publisherName} (SaoCheck est une initiative de ${info.publisherName})`],
                ["Forme juridique : ", info.legalForm],
                ["Immatriculation : ", info.registration],
                ["Adresse : ", info.address],
                ["E-mail : ", info.email],
                ["Téléphone : ", info.phone],
              ]),
            },
          },
        ];
        if (info.publicationDirector) {
          blocks.push({
            title: "Direction de la publication",
            paras: [`Directeur ou directrice de la publication : ${info.publicationDirector}.`],
          });
        }
        const host = lines([
          ["Nom : ", info.hostName],
          ["Adresse : ", info.hostAddress],
          ["Site : ", info.hostWebsite],
        ]);
        if (host.length > 0) blocks.push({ title: "Hébergement", list: { items: host } });
        blocks.push(
          {
            title: "Contenus et propriété intellectuelle",
            paras: [
              "Les contenus publiés sur ce site (textes, images, vérifications, éléments graphiques) sont protégés. Toute reproduction ou réutilisation doit mentionner la source. Pour toute demande d'utilisation, utilisez notre page Contact.",
            ],
          },
          {
            title: "Liens et sources externes",
            paras: [
              "Nos vérifications citent des sources et des publications externes. SaoCheck n'est pas responsable du contenu de ces sites tiers, dont les liens sont fournis pour permettre au lecteur de consulter les sources.",
            ],
          },
          {
            title: "Signaler une erreur ou nous contacter",
            paras: [
              "Si vous pensez qu'une vérification contient une erreur, vous pouvez nous la signaler. Pour toute autre question, contactez-nous.",
            ],
            cta: { label: "Signaler une erreur", to: ROUTES.signalerErreur },
          },
        );
        return blocks;
      },
    },
    privacy: {
      title: "Politique de confidentialité",
      intro: [
        "Cette page explique quelles données personnelles SaoCheck collecte lorsque vous utilisez ses formulaires, et comment elles sont utilisées.",
      ],
      // Texte fondé sur les formulaires réellement présents sur le site (Contact, Signaler une erreur,
      // Soumettre une information, Proposer un sujet). À compléter si le site utilise des cookies de mesure d'audience
      // ou d'autres outils de suivi.
      buildBlocks: (info) => [
        {
          title: "Qui est responsable de vos données ?",
          paras: [
            `Le site SaoCheck est porté par ${info.publisherName}. Pour toute question concernant vos données personnelles, vous pouvez nous écrire à ${info.dataContactEmail}.`,
          ],
        },
        {
          title: "Quelles données collectons-nous ?",
          paras: ["Nous collectons uniquement les informations que vous choisissez de nous transmettre via nos formulaires :"],
          list: {
            items: [
              "Formulaire de contact : nom, adresse e-mail, motif de la demande, sujet et message ;",
              "Formulaire « Signaler une erreur » : adresse de l'article concerné, nature du problème, explication, source éventuelle, et, si vous le souhaitez, nom et adresse e-mail ;",
              "Formulaire « Soumettre une information » : l'information ou le contenu que vous nous transmettez, et les coordonnées que vous décidez de fournir ;",
              "Formulaire « Proposer un sujet » : le sujet proposé, vos explications, les liens éventuels et, si vous le souhaitez, nom et adresse e-mail.",
            ],
          },
        },
        {
          title: "Pourquoi utilisons-nous ces données ?",
          paras: [
            "Vos informations servent uniquement à traiter votre demande : répondre à votre message, examiner un signalement d'erreur ou analyser une information soumise par le public.",
            "La soumission d'une information ne garantit pas qu'elle fera l'objet d'une vérification.",
          ],
        },
        {
          title: "Qui peut accéder à vos données ?",
          paras: ["Vos données sont accessibles aux personnes de l'équipe de SaoCheck et de WenakLabs chargées de traiter votre demande."],
        },
        {
          title: "Combien de temps les conservons-nous ?",
          paras: [
            info.retention
              ? `Vos données sont conservées ${info.retention}.`
              : "Vos données sont conservées le temps nécessaire au traitement de votre demande.",
          ],
        },
        {
          title: "Quels sont vos droits ?",
          paras: [
            `Vous pouvez demander l'accès à vos données, leur rectification ou leur suppression en écrivant à ${info.dataContactEmail}.`,
          ],
          cta: { label: "Nous contacter", to: ROUTES.contact },
        },
        ...(info.lastUpdated ? [{ title: "Mise à jour", paras: [`Dernière mise à jour : ${info.lastUpdated}.`] }] : []),
      ],
    },
  },

  en: {
    mentions: {
      title: "Legal notice",
      buildBlocks: (info) => {
        const blocks: ContentBlock[] = [
          {
            title: "Website publisher",
            paras: ["The SaoCheck website is published as part of the activities of WenakLabs."],
            list: {
              items: lines([
                ["Name: ", `${info.publisherName} (SaoCheck is an initiative of ${info.publisherName})`],
                ["Legal form: ", info.legalForm],
                ["Registration: ", info.registration],
                ["Address: ", info.address],
                ["Email: ", info.email],
                ["Telephone: ", info.phone],
              ]),
            },
          },
        ];
        if (info.publicationDirector) {
          blocks.push({ title: "Publication director", paras: [`Director of publication: ${info.publicationDirector}.`] });
        }
        const host = lines([
          ["Name: ", info.hostName],
          ["Address: ", info.hostAddress],
          ["Website: ", info.hostWebsite],
        ]);
        if (host.length > 0) blocks.push({ title: "Hosting", list: { items: host } });
        blocks.push(
          {
            title: "Content and intellectual property",
            paras: [
              "The content published on this website (texts, images, fact-checks, graphics) is protected. Any reproduction or reuse must credit the source. For any request to use our content, please use our Contact page.",
            ],
          },
          {
            title: "External links and sources",
            paras: [
              "Our fact-checks cite external sources and publications. SaoCheck is not responsible for the content of these third-party websites, which are linked so that readers can consult the sources.",
            ],
          },
          {
            title: "Report an error or contact us",
            paras: ["If you think a fact-check contains an error, you can report it to us. For any other question, please contact us."],
            cta: { label: "Report an error", to: ROUTES.signalerErreur },
          },
        );
        return blocks;
      },
    },
    privacy: {
      title: "Privacy policy",
      intro: ["This page explains what personal data SaoCheck collects when you use its forms, and how it is used."],
      buildBlocks: (info) => [
        {
          title: "Who is responsible for your data?",
          paras: [
            `The SaoCheck website is run by ${info.publisherName}. For any question about your personal data, you can write to us at ${info.dataContactEmail}.`,
          ],
        },
        {
          title: "What data do we collect?",
          paras: ["We only collect the information you choose to send us through our forms:"],
          list: {
            items: [
              "Contact form: name, email address, reason for the request, subject and message;",
              "“Report an error” form: address of the article concerned, nature of the problem, explanation, any source, and, if you wish, your name and email address;",
              "“Submit a claim” form: the information or content you send us, and any contact details you choose to provide;",
              "“Suggest a topic” form: the topic suggested, your explanation, any links and, if you wish, your name and email address.",
            ],
          },
        },
        {
          title: "Why do we use this data?",
          paras: [
            "Your information is used only to handle your request: to reply to your message, review an error report or analyse information submitted by the public.",
            "Submitting information does not guarantee that it will be fact-checked.",
          ],
        },
        {
          title: "Who can access your data?",
          paras: ["Your data can be accessed by the members of the SaoCheck and WenakLabs team responsible for handling your request."],
        },
        {
          title: "How long do we keep it?",
          paras: [
            info.retention ? `Your data is kept ${info.retention}.` : "Your data is kept for as long as necessary to handle your request.",
          ],
        },
        {
          title: "What are your rights?",
          paras: [`You can ask to access, correct or delete your data by writing to ${info.dataContactEmail}.`],
          cta: { label: "Contact us", to: ROUTES.contact },
        },
        ...(info.lastUpdated ? [{ title: "Updates", paras: [`Last updated: ${info.lastUpdated}.`] }] : []),
      ],
    },
  },

  ar: {
    mentions: {
      title: "الإشعار القانوني",
      buildBlocks: (info) => {
        const blocks: ContentBlock[] = [
          {
            title: "ناشر الموقع",
            paras: ["يُنشر موقع SaoCheck في إطار أنشطة WenakLabs."],
            list: {
              items: lines([
                ["الاسم: ", `${info.publisherName}، وتُعدّ SaoCheck مبادرة منها`],
                ["الشكل القانوني: ", info.legalForm],
                ["رقم التسجيل: ", info.registration],
                ["العنوان: ", info.address],
                ["البريد الإلكتروني: ", info.email],
                ["الهاتف: ", info.phone],
              ]),
            },
          },
        ];
        if (info.publicationDirector) {
          blocks.push({ title: "إدارة النشر", paras: [`مدير النشر أو مديرته: ${info.publicationDirector}.`] });
        }
        const host = lines([
          ["الاسم: ", info.hostName],
          ["العنوان: ", info.hostAddress],
          ["الموقع: ", info.hostWebsite],
        ]);
        if (host.length > 0) blocks.push({ title: "الاستضافة", list: { items: host } });
        blocks.push(
          {
            title: "المحتويات والملكية الفكرية",
            paras: [
              "المحتويات المنشورة على هذا الموقع (النصوص والصور والتحققات والعناصر الرسومية) محمية. ويجب ذكر المصدر عند أي نسخ أو إعادة استخدام. ولأي طلب استخدام، يُرجى استعمال صفحة الاتصال.",
            ],
          },
          {
            title: "الروابط والمصادر الخارجية",
            paras: [
              "تستشهد تحققاتنا بمصادر ومنشورات خارجية. ولا تتحمّل SaoCheck مسؤولية محتوى هذه المواقع الخارجية، التي تُوفَّر روابطها لتمكين القارئ من الرجوع إلى المصادر.",
            ],
          },
          {
            title: "الإبلاغ عن خطأ أو التواصل معنا",
            paras: ["إذا كنت تعتقد أن تحققًا ما يتضمّن خطأً، يمكنك إبلاغنا به. ولأي سؤال آخر، تواصل معنا."],
            cta: { label: "الإبلاغ عن خطأ", to: ROUTES.signalerErreur },
          },
        );
        return blocks;
      },
    },
    privacy: {
      title: "سياسة الخصوصية",
      intro: ["توضّح هذه الصفحة البيانات الشخصية التي تجمعها SaoCheck عند استخدامك لنماذجها، وكيفية استخدامها."],
      buildBlocks: (info) => [
        {
          title: "من المسؤول عن بياناتك؟",
          paras: [
            `يتولّى ${info.publisherName} تشغيل موقع SaoCheck. ولأي سؤال يتعلق ببياناتك الشخصية، يمكنك مراسلتنا على ${info.dataContactEmail}.`,
          ],
        },
        {
          title: "ما البيانات التي نجمعها؟",
          paras: ["لا نجمع إلا المعلومات التي تختار إرسالها إلينا عبر نماذجنا:"],
          list: {
            items: [
              "نموذج الاتصال: الاسم، والبريد الإلكتروني، وسبب الطلب، والموضوع، والرسالة؛",
              "نموذج «الإبلاغ عن خطأ»: رابط المقال المعني، وطبيعة المشكلة، والشرح، والمصدر إن وُجد، والاسم والبريد الإلكتروني إن رغبت في ذلك؛",
              "نموذج «أرسل معلومة»: المعلومة أو المحتوى الذي ترسله إلينا، وبيانات الاتصال التي تختار تقديمها؛",
              "نموذج «اقترح موضوعًا»: الموضوع المقترح، وشروحاتك، والروابط إن وُجدت، والاسم والبريد الإلكتروني إن رغبت في ذلك.",
            ],
          },
        },
        {
          title: "لماذا نستخدم هذه البيانات؟",
          paras: [
            "تُستخدم معلوماتك فقط لمعالجة طلبك: الرد على رسالتك، أو دراسة بلاغ عن خطأ، أو تحليل معلومة أرسلها الجمهور.",
            "ولا يضمن إرسال المعلومة أن تخضع للتحقق.",
          ],
        },
        {
          title: "من يمكنه الاطلاع على بياناتك؟",
          paras: ["يطّلع على بياناتك أعضاء فريق SaoCheck وWenakLabs المكلّفون بمعالجة طلبك."],
        },
        {
          title: "كم من الوقت نحتفظ بها؟",
          paras: [info.retention ? `نحتفظ ببياناتك ${info.retention}.` : "نحتفظ ببياناتك طوال المدة اللازمة لمعالجة طلبك."],
        },
        {
          title: "ما حقوقك؟",
          paras: [`يمكنك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها بمراسلتنا على ${info.dataContactEmail}.`],
          cta: { label: "تواصل معنا", to: ROUTES.contact },
        },
        ...(info.lastUpdated ? [{ title: "التحديث", paras: [`آخر تحديث: ${info.lastUpdated}.`] }] : []),
      ],
    },
  },
};

/** Titre, introduction et blocs d'une page légale, avec les informations de data/legalInfo.ts dans la langue choisie. */
export function useLegalPage(page: keyof LegalContent): { title: string; intro?: string[]; blocks: ContentBlock[] } {
  const { title, intro, buildBlocks } = useLocalized(legalContent)[page];
  const address = useLocalized(legalInfo.address).join(" ");
  const retention = useLocalized(legalInfo.retention);
  const formatDate = useFormatDate();

  const details: LegalDetails = {
    ...legalInfo,
    address,
    retention,
    lastUpdated: legalInfo.lastUpdated ? formatDate(legalInfo.lastUpdated) : "",
  };
  return { title, intro, blocks: buildBlocks(details) };
}
