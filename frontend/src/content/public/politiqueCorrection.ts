import type { ContentBlock } from "../../components/public/ContentPageLayout";
import { ROUTES } from "../../constants/editorial";
import type { Localized } from "../../i18n/localized";

// Texte : cahier de contenu, page « Politique de correction ».

export type PolitiqueCorrectionContent = {
  title: string;
  subtitle: string;
  processTitle: string;
  reportError: string;
  publishedCorrections: string;
  /**
   * Neuf blocs, dans cet ordre : engagement, éléments corrigeables, correction ou mise à jour,
   * signalement, traitement, erreur confirmée, historique, désaccords, engagement final.
   */
  blocks: [ContentBlock, ContentBlock, ContentBlock, ContentBlock, ContentBlock, ContentBlock, ContentBlock, ContentBlock, ContentBlock];
};

export const politiqueCorrectionContent: Localized<PolitiqueCorrectionContent> = {
  fr: {
    title: "Politique de correction",
    subtitle: "Reconnaître, expliquer et corriger nos erreurs, de façon visible et transparente.",
    processTitle: "De l'erreur signalée à la correction",
    reportError: "Signaler une erreur",
    publishedCorrections: "Corrections publiées",
    blocks: [
      {
        title: "Notre engagement",
        paras: [
          "La crédibilité de SaoCheck repose sur notre capacité à reconnaître, expliquer et corriger nos erreurs.",
          "Nous faisons tout notre possible pour publier des vérifications exactes et rigoureuses. Toutefois, des erreurs peuvent survenir : une donnée peut être mal interprétée, une source peut être mal comprise, un élément important peut avoir été omis ou de nouvelles informations peuvent apparaître après publication.",
        ],
        highlight: "Lorsqu'une correction est nécessaire, nous la faisons de manière ouverte, visible et transparente.",
      },
      {
        title: "Que pouvons-nous corriger ?",
        list: {
          intro: "Notre politique couvre notamment :",
          items: [
            "les erreurs factuelles ;",
            "les erreurs dans les chiffres ou les données ;",
            "les erreurs d'attribution ;",
            "les liens ou références erronés ;",
            "les informations importantes omises ;",
            "les erreurs de contexte susceptibles d'affecter la compréhension d'une vérification ;",
            "les erreurs susceptibles d'affecter le verdict final.",
          ],
        },
        after: ["Nous pouvons également mettre à jour une vérification lorsque de nouvelles informations fiables apparaissent."],
      },
      {
        title: "Correction ou mise à jour : quelle différence ?",
        subs: [
          {
            title: "CORRECTION",
            paras: [
              "Nous utilisons la mention CORRECTION lorsqu'une erreur factuelle ou une erreur significative est identifiée dans un contenu publié.",
            ],
            list: {
              intro: "La note de correction précise, dans la mesure du possible :",
              items: ["ce qui était incorrect ;", "ce qui a été corrigé ;", "la date de la correction."],
            },
            after: [
              "Lorsque l'erreur affecte substantiellement le contenu ou le verdict de la vérification, la modification doit être clairement signalée au lecteur.",
            ],
          },
          {
            title: "MISE À JOUR",
            paras: [
              "Nous utilisons la mention MISE À JOUR lorsqu'un article doit être complété ou actualisé à la suite de nouvelles informations, sans que le contenu initial constitue nécessairement une erreur.",
              "La note indique ce qui a été ajouté ou modifié et, lorsque cela est pertinent, la date de la mise à jour.",
            ],
          },
        ],
      },
      {
        title: "Comment signaler une erreur ?",
        paras: [
          "Si vous pensez qu'une vérification publiée par SaoCheck contient une erreur, vous pouvez nous la signaler à travers le formulaire « Signaler une erreur ».",
        ],
        list: {
          intro: "Pour permettre à notre équipe d'examiner efficacement votre demande, nous vous invitons à préciser :",
          items: [
            "le titre ou le lien de l'article concerné ;",
            "l'erreur que vous avez identifiée ;",
            "les éléments qui permettent de l'établir ;",
            "les sources ou documents permettant de vérifier votre signalement ;",
            "vos coordonnées, si vous souhaitez être recontacté.",
          ],
        },
        after: ["Lorsque cela est possible, nous vous encourageons à fournir des sources publiques et vérifiables."],
        cta: { label: "Signaler une erreur", to: ROUTES.signalerErreur },
      },
      {
        title: "Comment traitons-nous les signalements ?",
        paras: ["Chaque signalement pertinent est examiné par un membre de l'équipe éditoriale."],
        list: {
          intro: "Selon la nature du signalement, nous pouvons :",
          items: [
            "vérifier l'information concernée ;",
            "consulter les sources originales ;",
            "rechercher des sources complémentaires ;",
            "demander des explications ou éléments supplémentaires à l'auteur du signalement ;",
            "soumettre le contenu à une nouvelle relecture éditoriale ;",
            "décider de maintenir le contenu inchangé, de le mettre à jour ou de le corriger.",
          ],
        },
        after: [
          "Le fait de recevoir une contestation ne signifie pas automatiquement que l'article sera modifié. La décision repose sur l'examen des éléments de preuve.",
        ],
      },
      {
        title: "Que se passe-t-il lorsqu'une erreur est confirmée ?",
        list: {
          intro: "Lorsqu'une erreur est confirmée :",
          items: [
            "le contenu est corrigé ;",
            "une note CORRECTION est ajoutée lorsque cela est nécessaire ;",
            "la nature de la modification est expliquée ;",
            "la date de correction est indiquée ;",
            "lorsque le verdict initial est affecté, celui-ci est clairement réexaminé et modifié si nécessaire.",
          ],
        },
        after: [
          "Nous cherchons autant que possible à faire en sorte que les lecteurs ayant consulté la version initiale puissent également voir qu'une correction a été apportée.",
        ],
      },
      {
        title: "Les modifications ne doivent pas effacer l'historique",
        paras: [
          "Notre objectif n'est pas de faire disparaître silencieusement une erreur.",
          "Lorsqu'une modification importante est effectuée, nous conservons une indication permettant au lecteur de comprendre qu'une modification a été apportée et pourquoi.",
          "Les corrections importantes sont regroupées dans une page dédiée, « Corrections et mises à jour », qui permet de consulter l'historique des corrections significatives apportées aux vérifications de SaoCheck.",
        ],
        cta: { label: "Corrections et mises à jour", to: ROUTES.corrections },
      },
      {
        title: "Les plaintes et désaccords éditoriaux",
        paras: [
          "Une personne peut être en désaccord avec le verdict ou l'interprétation proposée par SaoCheck sans que cela constitue nécessairement une erreur.",
          "Nous distinguons donc un désaccord avec une conclusion de la présentation d'éléments crédibles démontrant une erreur factuelle ou méthodologique.",
          "Toute contestation sérieuse accompagnée d'éléments vérifiables est néanmoins examinée avec attention.",
        ],
      },
      {
        title: "Notre engagement final",
        paras: [
          "SaoCheck ne prétend pas être infaillible.",
          "Notre engagement est de travailler avec rigueur, transparence et honnêteté, et d'assumer nos erreurs lorsqu'elles sont établies.",
        ],
      },
    ],
  },

  en: {
    title: "Corrections policy",
    subtitle: "Acknowledging, explaining and correcting our mistakes, visibly and transparently.",
    processTitle: "From reported error to correction",
    reportError: "Report an error",
    publishedCorrections: "Published corrections",
    blocks: [
      {
        title: "Our commitment",
        paras: [
          "SaoCheck's credibility rests on our ability to acknowledge, explain and correct our mistakes.",
          "We do everything we can to publish accurate and rigorous fact-checks. Errors can nonetheless occur: data may be misinterpreted, a source may be misunderstood, an important element may have been left out, or new information may emerge after publication.",
        ],
        highlight: "When a correction is needed, we make it openly, visibly and transparently.",
      },
      {
        title: "What can we correct?",
        list: {
          intro: "In particular, our policy covers:",
          items: [
            "factual errors;",
            "errors in figures or data;",
            "attribution errors;",
            "incorrect links or references;",
            "important information that was left out;",
            "errors of context that may affect the understanding of a fact-check;",
            "errors that may affect the final verdict.",
          ],
        },
        after: ["We may also update a fact-check when reliable new information emerges."],
      },
      {
        title: "Correction or update: what is the difference?",
        subs: [
          {
            title: "CORRECTION",
            paras: ["We use the label CORRECTION when a factual or significant error is identified in published content."],
            list: {
              intro: "As far as possible, the correction note states:",
              items: ["what was incorrect;", "what has been corrected;", "the date of the correction."],
            },
            after: [
              "When the error substantially affects the content or the verdict of the fact-check, the change must be clearly flagged to readers.",
            ],
          },
          {
            title: "UPDATE",
            paras: [
              "We use the label UPDATE when an article needs to be supplemented or brought up to date following new information, without the original content necessarily being an error.",
              "The note states what has been added or changed and, where relevant, the date of the update.",
            ],
          },
        ],
      },
      {
        title: "How do I report an error?",
        paras: [
          "If you think a fact-check published by SaoCheck contains an error, you can report it to us using the “Report an error” form.",
        ],
        list: {
          intro: "To help our team review your request efficiently, please include:",
          items: [
            "the title of, or link to, the article concerned;",
            "the error you have identified;",
            "the evidence that establishes it;",
            "sources or documents that allow your report to be checked;",
            "your contact details, if you would like us to get back to you.",
          ],
        },
        after: ["Wherever possible, we encourage you to provide public, verifiable sources."],
        cta: { label: "Report an error", to: ROUTES.signalerErreur },
      },
      {
        title: "How do we handle reports?",
        paras: ["Every relevant report is reviewed by a member of the editorial team."],
        list: {
          intro: "Depending on the nature of the report, we may:",
          items: [
            "check the information concerned;",
            "consult the original sources;",
            "look for additional sources;",
            "ask the person who made the report for further explanations or evidence;",
            "put the content through a new editorial review;",
            "decide to leave the content unchanged, update it or correct it.",
          ],
        },
        after: [
          "Receiving a challenge does not automatically mean the article will be changed. The decision is based on an examination of the evidence.",
        ],
      },
      {
        title: "What happens when an error is confirmed?",
        list: {
          intro: "When an error is confirmed:",
          items: [
            "the content is corrected;",
            "a CORRECTION note is added where necessary;",
            "the nature of the change is explained;",
            "the date of the correction is stated;",
            "if the original verdict is affected, it is clearly re-examined and changed if necessary.",
          ],
        },
        after: [
          "As far as possible, we try to make sure that readers who saw the original version can also see that a correction has been made.",
        ],
      },
      {
        title: "Changes must not erase the record",
        paras: [
          "Our aim is not to make an error quietly disappear.",
          "When a significant change is made, we keep a note that allows readers to understand that a change was made and why.",
          "Significant corrections are listed on a dedicated page, “Corrections and updates”, where you can consult the record of significant corrections made to SaoCheck's fact-checks.",
        ],
        cta: { label: "Corrections and updates", to: ROUTES.corrections },
      },
      {
        title: "Complaints and editorial disagreements",
        paras: [
          "A person may disagree with the verdict or interpretation offered by SaoCheck without this necessarily amounting to an error.",
          "We therefore distinguish between disagreement with a conclusion and the presentation of credible evidence showing a factual or methodological error.",
          "Any serious challenge backed by verifiable evidence is nonetheless examined carefully.",
        ],
      },
      {
        title: "Our final commitment",
        paras: [
          "SaoCheck does not claim to be infallible.",
          "Our commitment is to work with rigour, transparency and honesty, and to own our mistakes when they are established.",
        ],
      },
    ],
  },

  ar: {
    title: "سياسة التصحيح",
    subtitle: "الاعتراف بأخطائنا وشرحها وتصحيحها، بشكل واضح وشفاف.",
    processTitle: "من الإبلاغ عن الخطأ إلى تصحيحه",
    reportError: "الإبلاغ عن خطأ",
    publishedCorrections: "التصحيحات المنشورة",
    blocks: [
      {
        title: "التزامنا",
        paras: [
          "تقوم مصداقية SaoCheck على قدرتنا على الاعتراف بأخطائنا وشرحها وتصحيحها.",
          "نبذل كل ما في وسعنا لنشر تحققات دقيقة ورصينة. ومع ذلك قد تقع أخطاء: فقد تُفسَّر معطيات تفسيرًا خاطئًا، أو يُساء فهم مصدر، أو يُغفل عنصر مهم، أو تظهر معلومات جديدة بعد النشر.",
        ],
        highlight: "عندما يكون التصحيح ضروريًا، نجريه بشكل علني وواضح وشفاف.",
      },
      {
        title: "ما الذي يمكننا تصحيحه؟",
        list: {
          intro: "تشمل سياستنا على وجه الخصوص:",
          items: [
            "الأخطاء الواقعية؛",
            "الأخطاء في الأرقام أو البيانات؛",
            "الأخطاء في نسبة الأقوال؛",
            "الروابط أو المراجع الخاطئة؛",
            "المعلومات المهمة التي أُغفلت؛",
            "أخطاء السياق التي قد تؤثّر في فهم التحقق؛",
            "الأخطاء التي قد تؤثّر في الحكم النهائي.",
          ],
        },
        after: ["ويمكننا كذلك تحديث تحقق ما عند ظهور معلومات جديدة موثوقة."],
      },
      {
        title: "التصحيح أم التحديث: ما الفرق؟",
        subs: [
          {
            title: "تصحيح",
            paras: ["نستخدم عبارة «تصحيح» عندما يُكتشف خطأ واقعي أو خطأ جوهري في محتوى منشور."],
            list: {
              intro: "وتوضّح ملاحظة التصحيح، قدر الإمكان:",
              items: ["ما الذي كان غير صحيح؛", "ما الذي صُحِّح؛", "تاريخ التصحيح."],
            },
            after: ["وعندما يؤثّر الخطأ تأثيرًا جوهريًا في محتوى التحقق أو حكمه، يجب تنبيه القارئ إلى التعديل بوضوح."],
          },
          {
            title: "تحديث",
            paras: [
              "نستخدم عبارة «تحديث» عندما يحتاج مقال إلى استكمال أو تحديث في ضوء معلومات جديدة، دون أن يكون المحتوى الأصلي خطأً بالضرورة.",
              "وتوضّح الملاحظة ما أُضيف أو عُدِّل، وعند الاقتضاء تاريخ التحديث.",
            ],
          },
        ],
      },
      {
        title: "كيف أبلّغ عن خطأ؟",
        paras: ["إذا كنت تعتقد أن تحققًا نشرته SaoCheck يتضمّن خطأً، يمكنك إبلاغنا عبر نموذج «الإبلاغ عن خطأ»."],
        list: {
          intro: "ولتمكين فريقنا من دراسة طلبك بفعالية، نرجو أن تحدّد:",
          items: [
            "عنوان المقال المعني أو رابطه؛",
            "الخطأ الذي رصدته؛",
            "العناصر التي تُثبته؛",
            "المصادر أو الوثائق التي تتيح التحقق من بلاغك؛",
            "بيانات الاتصال بك، إذا كنت ترغب في أن نتواصل معك.",
          ],
        },
        after: ["ونشجّعك، كلما أمكن، على تقديم مصادر علنية يمكن التحقق منها."],
        cta: { label: "الإبلاغ عن خطأ", to: ROUTES.signalerErreur },
      },
      {
        title: "كيف نعالج البلاغات؟",
        paras: ["يدرس عضو من فريق التحرير كل بلاغ وجيه."],
        list: {
          intro: "وبحسب طبيعة البلاغ، يمكننا:",
          items: [
            "التحقق من المعلومة المعنية؛",
            "الرجوع إلى المصادر الأصلية؛",
            "البحث عن مصادر إضافية؛",
            "طلب توضيحات أو عناصر إضافية من صاحب البلاغ؛",
            "إخضاع المحتوى لمراجعة تحريرية جديدة؛",
            "تقرير الإبقاء على المحتوى دون تغيير، أو تحديثه، أو تصحيحه.",
          ],
        },
        after: ["تلقّي اعتراض لا يعني تلقائيًا أن المقال سيُعدَّل. فالقرار يستند إلى دراسة الأدلة."],
      },
      {
        title: "ماذا يحدث عندما يتأكّد الخطأ؟",
        list: {
          intro: "عندما يتأكّد الخطأ:",
          items: [
            "يُصحَّح المحتوى؛",
            "تُضاف ملاحظة «تصحيح» عند الضرورة؛",
            "تُشرح طبيعة التعديل؛",
            "يُذكر تاريخ التصحيح؛",
            "إذا تأثّر الحكم الأصلي، يُعاد النظر فيه بوضوح ويُعدَّل عند الضرورة.",
          ],
        },
        after: ["ونسعى قدر الإمكان إلى أن يتمكّن القرّاء الذين اطّلعوا على النسخة الأصلية من معرفة أن تصحيحًا قد أُجري."],
      },
      {
        title: "التعديلات لا تمحو السجل",
        paras: [
          "ليس هدفنا إخفاء الخطأ بصمت.",
          "وعند إجراء تعديل مهم، نحتفظ بإشارة تتيح للقارئ أن يفهم أن تعديلًا قد أُجري ولماذا.",
          "وتُجمع التصحيحات المهمة في صفحة مخصّصة بعنوان «التصحيحات والتحديثات»، تتيح الاطلاع على سجل التصحيحات الجوهرية التي أُدخلت على تحققات SaoCheck.",
        ],
        cta: { label: "التصحيحات والتحديثات", to: ROUTES.corrections },
      },
      {
        title: "الشكاوى والخلافات التحريرية",
        paras: [
          "قد يختلف شخص مع الحكم أو التفسير الذي تقدّمه SaoCheck دون أن يشكّل ذلك خطأً بالضرورة.",
          "لذلك نميّز بين الاختلاف مع استنتاج ما وبين تقديم عناصر موثوقة تُثبت خطأً واقعيًا أو منهجيًا.",
          "ومع ذلك، يُدرس بعناية كل اعتراض جاد مدعوم بعناصر يمكن التحقق منها.",
        ],
      },
      {
        title: "التزامنا الختامي",
        paras: ["لا تدّعي SaoCheck العصمة من الخطأ.", "والتزامنا هو العمل بدقة وشفافية ونزاهة، وتحمّل مسؤولية أخطائنا عندما تثبت."],
      },
    ],
  },
};
