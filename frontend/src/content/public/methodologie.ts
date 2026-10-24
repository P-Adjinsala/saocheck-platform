import type { ContentBlock } from "../../components/public/ContentPageLayout";
import { ROUTES } from "../../constants/editorial";
import type { Localized } from "../../i18n/localized";

// Texte : cahier de contenu, page « Notre méthodologie ». À faire valider par SaoCheck et WenakLabs.

type Link = { label: string; to: string };

export type MethodologieContent = {
  title: string;
  subtitle: string;
  introLead: string;
  introText: string;
  steps: ContentBlock[];
  summaryLabel: string;
  stepsLabel: string;
  stepsHeading: (count: number) => string;
  furtherTitle: string;
  further: Link[];
};

export const methodologieContent: Localized<MethodologieContent> = {
  fr: {
    title: "Notre méthodologie",
    subtitle: "Comment SaoCheck vérifie les informations",
    introLead: "Une vérification des faits ne consiste pas simplement à rechercher sur Internet si une information est vraie ou fausse.",
    introText:
      "À SaoCheck, chaque vérification suit une démarche structurée visant à identifier précisément l'affirmation, rechercher les éléments de preuve disponibles, confronter les différentes sources et parvenir à une conclusion fondée sur les faits.",
    steps: [
      {
        title: "1. Identifier une affirmation à vérifier",
        paras: ["Une affirmation peut être identifiée par notre équipe éditoriale ou nous être soumise par le public."],
        list: {
          intro: "Nous pouvons notamment surveiller :",
          items: [
            "les réseaux sociaux ;",
            "les médias en ligne et traditionnels ;",
            "les déclarations publiques ;",
            "les contenus viraux ;",
            "les images et vidéos largement partagées ;",
            "les documents et publications numériques ;",
            "les informations signalées directement à SaoCheck.",
          ],
        },
        after: [
          "Nous ne vérifions pas automatiquement tout ce qui circule sur Internet.",
          "Nous privilégions les affirmations qui présentent un intérêt public, une portée significative ou un risque potentiel de désinformation, et qui peuvent effectivement faire l'objet d'une vérification factuelle.",
        ],
      },
      {
        title: "2. Déterminer exactement ce qui est affirmé",
        list: {
          intro: "Avant de commencer une recherche, nous cherchons à établir précisément :",
          items: [
            "ce qui a été affirmé ;",
            "qui est à l'origine de l'affirmation ;",
            "quand et où elle a été formulée ;",
            "dans quel contexte ;",
            "sous quelle forme elle circule ;",
            "quelle est la portée exacte de l'affirmation.",
          ],
        },
        after: [
          "Cette étape est essentielle car une formulation imprécise peut conduire à vérifier autre chose que l'affirmation réellement diffusée.",
        ],
      },
      {
        title: "3. Retrouver la source originale",
        paras: ["Lorsque cela est possible, nous recherchons la publication ou la source à l'origine du contenu."],
        list: {
          intro: "Selon les cas, cela peut nécessiter :",
          items: [
            "une recherche avancée sur Internet ;",
            "la consultation d'archives ;",
            "une recherche d'image inversée ;",
            "l'analyse des métadonnées disponibles ;",
            "la consultation de publications antérieures ;",
            "la comparaison de différentes versions d'un même contenu ;",
            "l'utilisation d'outils OSINT.",
          ],
        },
        after: [
          "Nous cherchons à remonter aussi près que possible de la source originale afin d'éviter de vérifier une copie, une citation déformée ou une publication sortie de son contexte.",
        ],
      },
      {
        title: "4. Rechercher les éléments de preuve",
        paras: ["Nous confrontons l'affirmation à des sources fiables et pertinentes."],
        list: {
          intro: "Selon le sujet, ces sources peuvent inclure :",
          items: [
            "des documents officiels ;",
            "des données statistiques ;",
            "des rapports institutionnels ;",
            "des publications scientifiques ;",
            "des textes juridiques ;",
            "des bases de données ;",
            "des archives ;",
            "des déclarations publiques ;",
            "des documents originaux ;",
            "des sources médiatiques reconnues ;",
            "des témoignages ou entretiens avec des personnes compétentes.",
          ],
        },
        after: ["Nous privilégions, lorsque cela est possible, les sources primaires et directement vérifiables."],
      },
      {
        title: "5. Croiser et évaluer les sources",
        paras: ["Une information n'est pas considérée comme fiable uniquement parce qu'elle apparaît sur un site ou dans une publication."],
        list: {
          intro: "Nous évaluons notamment :",
          items: [
            "l'origine de la source ;",
            "sa fiabilité ;",
            "la date de publication ;",
            "la méthodologie utilisée lorsqu'il s'agit de données ;",
            "la cohérence avec d'autres sources ;",
            "les éventuels intérêts ou liens susceptibles d'influencer l'information.",
          ],
        },
        after: ["Lorsque cela est pertinent, les éléments importants sont confrontés à plusieurs sources indépendantes."],
      },
      {
        title: "6. Contacter l'auteur ou la personne concernée",
        paras: [
          "Lorsque cela est possible et pertinent, SaoCheck contacte la personne, l'organisation ou l'institution à l'origine de l'affirmation.",
        ],
        list: {
          intro: "Cette démarche permet notamment :",
          items: [
            "de demander les sources ayant servi à établir l'affirmation ;",
            "de recueillir des explications supplémentaires ;",
            "de vérifier si certains éléments de contexte ont été omis ;",
            "de permettre à la personne concernée de répondre aux éléments de la vérification.",
          ],
        },
        after: [
          "L'absence de réponse ne bloque toutefois pas nécessairement une vérification lorsque les éléments disponibles permettent de poursuivre le travail.",
        ],
      },
      {
        title: "7. Analyser les éléments et déterminer le verdict",
        paras: [
          "Une fois les recherches effectuées, les éléments recueillis sont analysés et confrontés à l'affirmation initiale.",
          "SaoCheck utilise les verdicts suivants : Vrai, Faux, Trompeur, Non prouvé, Hors contexte, Satire, Exagéré, Sous-estimé. Chaque verdict est expliqué sur notre page Nos verdicts.",
          "Notre objectif n'est pas de simplifier artificiellement une réalité complexe, mais de donner au public la conclusion la plus précise possible au regard des preuves disponibles.",
        ],
        cta: { label: "Voir nos verdicts", to: ROUTES.verdicts },
      },
      {
        title: "8. Rédiger et relire la vérification",
        paras: ["La vérification est ensuite rédigée de manière claire et accessible."],
        list: {
          intro: "Chaque article doit permettre au lecteur de comprendre :",
          items: [
            "quelle affirmation est vérifiée ;",
            "dans quel contexte elle a été formulée ;",
            "quelles sont les sources ou publications à l'origine de l'affirmation ;",
            "quelles recherches ont été effectuées ;",
            "quelles preuves ont été trouvées ;",
            "pourquoi ces preuves conduisent au verdict retenu.",
          ],
        },
        after: ["Le travail fait ensuite l'objet d'une relecture éditoriale avant publication."],
      },
      {
        title: "9. Publier et rester ouvert aux retours",
        paras: [
          "Après publication, SaoCheck reste attentif aux nouvelles informations, aux réactions et aux éventuelles erreurs signalées.",
          "Une vérification n'est pas considérée comme figée lorsque de nouvelles preuves crédibles apparaissent.",
          "Si une erreur est identifiée, nous appliquons notre Politique de correction.",
        ],
        cta: { label: "Politique de correction", to: ROUTES.politiqueCorrection },
      },
    ],
    summaryLabel: "Sommaire",
    stepsLabel: "Les étapes",
    stepsHeading: (count) => `Les ${count} étapes`,
    furtherTitle: "Pour aller plus loin",
    further: [
      { label: "Nos verdicts", to: ROUTES.verdicts },
      { label: "Nos sources", to: ROUTES.sources },
      { label: "Nos principes", to: ROUTES.principes },
    ],
  },

  en: {
    title: "Our methodology",
    subtitle: "How SaoCheck checks information",
    introLead: "Fact-checking is not simply a matter of searching the internet to see whether something is true or false.",
    introText:
      "At SaoCheck, every fact-check follows a structured process: identifying the claim precisely, looking for the available evidence, comparing different sources and reaching a conclusion based on the facts.",
    steps: [
      {
        title: "1. Identify a claim to check",
        paras: ["A claim may be identified by our editorial team or submitted to us by the public."],
        list: {
          intro: "In particular, we may monitor:",
          items: [
            "social media;",
            "online and traditional media;",
            "public statements;",
            "viral content;",
            "widely shared images and videos;",
            "digital documents and publications;",
            "information reported directly to SaoCheck.",
          ],
        },
        after: [
          "We do not automatically check everything that circulates online.",
          "We prioritise claims that are of public interest, have significant reach or carry a potential risk of disinformation, and that can actually be checked against the facts.",
        ],
      },
      {
        title: "2. Establish exactly what is being claimed",
        list: {
          intro: "Before starting our research, we try to establish precisely:",
          items: [
            "what was claimed;",
            "who made the claim;",
            "when and where it was made;",
            "in what context;",
            "in what form it is circulating;",
            "the exact scope of the claim.",
          ],
        },
        after: [
          "This step is essential, because imprecise wording can lead us to check something other than the claim actually being spread.",
        ],
      },
      {
        title: "3. Find the original source",
        paras: ["Wherever possible, we look for the publication or source the content originated from."],
        list: {
          intro: "Depending on the case, this may involve:",
          items: [
            "advanced internet searches;",
            "consulting archives;",
            "reverse image searches;",
            "analysing the available metadata;",
            "consulting earlier publications;",
            "comparing different versions of the same content;",
            "using OSINT tools.",
          ],
        },
        after: [
          "We try to get as close as possible to the original source, to avoid checking a copy, a distorted quote or a post taken out of context.",
        ],
      },
      {
        title: "4. Look for evidence",
        paras: ["We compare the claim with reliable and relevant sources."],
        list: {
          intro: "Depending on the subject, these sources may include:",
          items: [
            "official documents;",
            "statistical data;",
            "institutional reports;",
            "scientific publications;",
            "legal texts;",
            "databases;",
            "archives;",
            "public statements;",
            "original documents;",
            "recognised media sources;",
            "testimony from, or interviews with, qualified people.",
          ],
        },
        after: ["Wherever possible, we favour primary sources that can be verified directly."],
      },
      {
        title: "5. Cross-check and assess sources",
        paras: ["Information is not considered reliable simply because it appears on a website or in a publication."],
        list: {
          intro: "In particular, we assess:",
          items: [
            "where the source comes from;",
            "its reliability;",
            "its publication date;",
            "the methodology used, in the case of data;",
            "its consistency with other sources;",
            "any interests or ties that could influence the information.",
          ],
        },
        after: ["Where relevant, key elements are checked against several independent sources."],
      },
      {
        title: "6. Contact the author or the person concerned",
        paras: ["Where possible and relevant, SaoCheck contacts the person, organisation or institution behind the claim."],
        list: {
          intro: "This allows us in particular to:",
          items: [
            "ask for the sources used to support the claim;",
            "gather further explanations;",
            "check whether any context has been left out;",
            "give the person concerned the opportunity to respond to the findings of the fact-check.",
          ],
        },
        after: [
          "A lack of response does not necessarily stop a fact-check, however, when the available evidence allows the work to continue.",
        ],
      },
      {
        title: "7. Analyse the evidence and reach a verdict",
        paras: [
          "Once the research is complete, the evidence gathered is analysed and compared with the original claim.",
          "SaoCheck uses the following verdicts: True, False, Misleading, Unproven, Out of context, Satire, Exaggerated, Understated. Each verdict is explained on our Our verdicts page.",
          "Our aim is not to artificially simplify a complex reality, but to give the public the most precise conclusion possible in light of the available evidence.",
        ],
        cta: { label: "See our verdicts", to: ROUTES.verdicts },
      },
      {
        title: "8. Write and review the fact-check",
        paras: ["The fact-check is then written in a clear and accessible way."],
        list: {
          intro: "Every article must enable readers to understand:",
          items: [
            "which claim is being checked;",
            "the context in which it was made;",
            "the sources or posts the claim originated from;",
            "what research was carried out;",
            "what evidence was found;",
            "why that evidence leads to the verdict reached.",
          ],
        },
        after: ["The work then undergoes an editorial review before publication."],
      },
      {
        title: "9. Publish and stay open to feedback",
        paras: [
          "After publication, SaoCheck keeps an eye out for new information, reactions and any errors reported.",
          "A fact-check is not considered final if credible new evidence emerges.",
          "If an error is identified, we apply our Corrections policy.",
        ],
        cta: { label: "Corrections policy", to: ROUTES.politiqueCorrection },
      },
    ],
    summaryLabel: "Contents",
    stepsLabel: "The steps",
    stepsHeading: (count) => `The ${count} steps`,
    furtherTitle: "Find out more",
    further: [
      { label: "Our verdicts", to: ROUTES.verdicts },
      { label: "Our sources", to: ROUTES.sources },
      { label: "Our principles", to: ROUTES.principes },
    ],
  },

  ar: {
    title: "منهجيتنا",
    subtitle: "كيف تتحقق SaoCheck من المعلومات",
    introLead: "التحقق من الأخبار لا يعني مجرد البحث على الإنترنت لمعرفة ما إذا كانت معلومة ما صحيحة أم خاطئة.",
    introText:
      "في SaoCheck، يتبع كل تحقق مسارًا منظّمًا يهدف إلى تحديد الادعاء بدقة، والبحث عن الأدلة المتاحة، ومقارنة المصادر المختلفة، والوصول إلى نتيجة قائمة على الوقائع.",
    steps: [
      {
        title: "1. تحديد ادعاء للتحقق منه",
        paras: ["قد يرصد فريقنا التحريري الادعاء، أو يرسله إلينا الجمهور."],
        list: {
          intro: "ويمكننا على وجه الخصوص رصد:",
          items: [
            "شبكات التواصل الاجتماعي؛",
            "وسائل الإعلام الإلكترونية والتقليدية؛",
            "التصريحات العامة؛",
            "المحتويات واسعة الانتشار؛",
            "الصور ومقاطع الفيديو المتداولة على نطاق واسع؛",
            "الوثائق والمنشورات الرقمية؛",
            "المعلومات المُبلَّغ عنها مباشرة إلى SaoCheck.",
          ],
        },
        after: [
          "نحن لا نتحقق تلقائيًا من كل ما يُتداول على الإنترنت.",
          "ونعطي الأولوية للادعاءات ذات المصلحة العامة، أو الانتشار الواسع، أو الخطر المحتمل للتضليل، والتي يمكن فعلًا التحقق منها بالوقائع.",
        ],
      },
      {
        title: "2. تحديد ما يُدّعى بالضبط",
        list: {
          intro: "قبل بدء البحث، نسعى إلى تحديد ما يلي بدقة:",
          items: ["ما الذي ادُّعي؛", "من صاحب الادعاء؛", "متى وأين صدر؛", "في أي سياق؛", "بأي شكل يُتداول؛", "ما النطاق الدقيق للادعاء."],
        },
        after: ["هذه الخطوة أساسية، لأن الصياغة غير الدقيقة قد تقود إلى التحقق من أمر آخر غير الادعاء المتداول فعلًا."],
      },
      {
        title: "3. العثور على المصدر الأصلي",
        paras: ["نبحث، كلما أمكن، عن المنشور أو المصدر الذي انطلق منه المحتوى."],
        list: {
          intro: "وقد يتطلّب ذلك بحسب الحالة:",
          items: [
            "بحثًا متقدمًا على الإنترنت؛",
            "الرجوع إلى الأرشيف؛",
            "بحثًا عكسيًا عن الصور؛",
            "تحليل البيانات الوصفية المتاحة؛",
            "الاطلاع على منشورات سابقة؛",
            "مقارنة نسخ مختلفة من المحتوى نفسه؛",
            "استخدام أدوات الاستخبارات مفتوحة المصدر (OSINT).",
          ],
        },
        after: ["نسعى إلى الاقتراب قدر الإمكان من المصدر الأصلي، تجنّبًا للتحقق من نسخة منقولة أو اقتباس محرّف أو منشور منتزع من سياقه."],
      },
      {
        title: "4. البحث عن الأدلة",
        paras: ["نقارن الادعاء بمصادر موثوقة وذات صلة."],
        list: {
          intro: "وبحسب الموضوع، قد تشمل هذه المصادر:",
          items: [
            "وثائق رسمية؛",
            "بيانات إحصائية؛",
            "تقارير مؤسسية؛",
            "منشورات علمية؛",
            "نصوصًا قانونية؛",
            "قواعد بيانات؛",
            "أرشيفات؛",
            "تصريحات عامة؛",
            "وثائق أصلية؛",
            "مصادر إعلامية معروفة؛",
            "شهادات أو مقابلات مع أشخاص مختصين.",
          ],
        },
        after: ["ونفضّل، كلما أمكن، المصادر الأولية التي يمكن التحقق منها مباشرة."],
      },
      {
        title: "5. مقارنة المصادر وتقييمها",
        paras: ["لا تُعدّ المعلومة موثوقة لمجرد ظهورها في موقع أو منشور."],
        list: {
          intro: "ونقيّم على وجه الخصوص:",
          items: [
            "أصل المصدر؛",
            "موثوقيته؛",
            "تاريخ النشر؛",
            "المنهجية المستخدمة عندما يتعلق الأمر ببيانات؛",
            "اتّساقه مع مصادر أخرى؛",
            "المصالح أو الروابط التي قد تؤثّر في المعلومة.",
          ],
        },
        after: ["وعند الاقتضاء، تُقارَن العناصر المهمة بعدة مصادر مستقلة."],
      },
      {
        title: "6. التواصل مع صاحب الادعاء أو الشخص المعني",
        paras: ["كلما كان ذلك ممكنًا ومناسبًا، تتواصل SaoCheck مع الشخص أو المنظمة أو المؤسسة التي صدر عنها الادعاء."],
        list: {
          intro: "ويتيح ذلك على وجه الخصوص:",
          items: [
            "طلب المصادر التي استند إليها الادعاء؛",
            "الحصول على توضيحات إضافية؛",
            "التحقق مما إذا كانت بعض عناصر السياق قد أُغفلت؛",
            "تمكين الشخص المعني من الرد على ما توصّل إليه التحقق.",
          ],
        },
        after: ["غير أن عدم الرد لا يوقف التحقق بالضرورة، إذا كانت العناصر المتاحة تسمح بمواصلة العمل."],
      },
      {
        title: "7. تحليل العناصر وتحديد الحكم",
        paras: [
          "بعد إتمام البحث، تُحلَّل العناصر التي جُمعت وتُقارَن بالادعاء الأصلي.",
          "تستخدم SaoCheck الأحكام التالية: صحيح، خطأ، مضلِّل، غير مُثبَت، خارج السياق، ساخر، مُبالَغ فيه، مُهوَّن منه. ويُشرح كل حكم في صفحة «أحكامنا».",
          "ليس هدفنا تبسيط واقع معقّد تبسيطًا مصطنعًا، بل تقديم أدقّ نتيجة ممكنة للجمهور في ضوء الأدلة المتاحة.",
        ],
        cta: { label: "اطّلع على أحكامنا", to: ROUTES.verdicts },
      },
      {
        title: "8. كتابة التحقق ومراجعته",
        paras: ["يُكتب التحقق بعد ذلك بأسلوب واضح وسهل الفهم."],
        list: {
          intro: "ويجب أن يتيح كل مقال للقارئ أن يفهم:",
          items: [
            "ما الادعاء الذي يجري التحقق منه؛",
            "في أي سياق صدر؛",
            "ما المصادر أو المنشورات التي انطلق منها الادعاء؛",
            "ما الأبحاث التي أُجريت؛",
            "ما الأدلة التي عُثر عليها؛",
            "لماذا تقود هذه الأدلة إلى الحكم المعتمد.",
          ],
        },
        after: ["ثم يخضع العمل لمراجعة تحريرية قبل النشر."],
      },
      {
        title: "9. النشر والبقاء منفتحين على الملاحظات",
        paras: [
          "بعد النشر، تظل SaoCheck منتبهة للمعلومات الجديدة وردود الفعل والأخطاء التي قد يُبلَّغ عنها.",
          "لا يُعدّ التحقق نهائيًا إذا ظهرت أدلة جديدة ذات مصداقية.",
          "وإذا ثبت وجود خطأ، نطبّق سياسة التصحيح الخاصة بنا.",
        ],
        cta: { label: "سياسة التصحيح", to: ROUTES.politiqueCorrection },
      },
    ],
    summaryLabel: "المحتويات",
    stepsLabel: "الخطوات",
    stepsHeading: (count) => `الخطوات الـ${count}`,
    furtherTitle: "للمزيد",
    further: [
      { label: "أحكامنا", to: ROUTES.verdicts },
      { label: "مصادرنا", to: ROUTES.sources },
      { label: "مبادئنا", to: ROUTES.principes },
    ],
  },
};
