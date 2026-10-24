import type { ContentBlock } from "../../components/public/ContentPageLayout";
import { ROUTES } from "../../constants/editorial";
import type { Localized } from "../../i18n/localized";

// Texte : cahier de contenu, page « Nos principes et notre indépendance éditoriale ».

export type PrincipesContent = {
  title: string;
  subtitle: string;
  principlesTitle: string;
  /** Le premier bloc est l'engagement (bandeau sombre), les suivants sont les principes. */
  blocks: ContentBlock[];
};

export const principesContent: Localized<PrincipesContent> = {
  fr: {
    title: "Nos principes",
    subtitle: "Notre indépendance éditoriale",
    principlesTitle: "Nos huit principes",
    blocks: [
      {
        title: "Notre engagement",
        paras: [
          "La crédibilité du fact-checking repose autant sur la qualité des recherches que sur l'indépendance, la transparence et la cohérence du processus éditorial.",
          "SaoCheck s'engage à conduire ses activités de vérification selon des principes de non-partisanerie, d'équité, de transparence, d'exactitude et de responsabilité éditoriale.",
          "Ces principes s'inscrivent dans les bonnes pratiques internationales du fact-checking, notamment celles définies par l'International Fact-Checking Network (IFCN).",
        ],
      },
      {
        title: "1. Non-partisanerie et équité",
        paras: [
          "SaoCheck ne soutient aucun parti politique, candidat ou mouvement politique.",
          "Nous ne cherchons pas à défendre ou à attaquer une personne ou une organisation.",
          "Une même affirmation doit être soumise aux mêmes exigences de vérification, quelle que soit l'identité de son auteur.",
        ],
        highlight: "Ce sont les éléments de preuve qui déterminent nos conclusions, et non l'identité de la personne concernée.",
        after: [
          "Nous cherchons également à éviter de concentrer nos vérifications systématiquement sur un seul camp ou une seule catégorie d'acteurs.",
        ],
      },
      {
        title: "2. Les faits avant les opinions",
        paras: [
          "Notre travail porte principalement sur des affirmations présentées comme des faits vérifiables.",
          "Nous ne cherchons pas à déterminer si une opinion, une préférence politique ou une interprétation personnelle est « vraie » ou « fausse ».",
          "Lorsque nous vérifions une déclaration, nous cherchons à déterminer ce que les éléments disponibles permettent réellement d'établir.",
        ],
      },
      {
        title: "3. Transparence des sources",
        paras: [
          "Nos lecteurs doivent pouvoir comprendre sur quelles informations repose une conclusion.",
          "Nous indiquons donc, dans la mesure du possible, les sources utilisées pour établir nos vérifications et fournissons les liens permettant de les consulter.",
          "Lorsque la sécurité d'une personne ou une raison légitime empêche de rendre une source publique, nous indiquons autant d'informations que possible sans compromettre sa sécurité.",
          "Nous distinguons également les sources primaires, secondaires et les sources d'expertise lorsque cela est pertinent.",
        ],
      },
      {
        title: "4. Transparence de la méthodologie",
        paras: [
          "Nous expliquons publiquement comment nous sélectionnons, recherchons, rédigeons, relisons, publions et corrigeons nos vérifications.",
          "Cette transparence permet aux lecteurs de comprendre notre démarche et, lorsque cela est possible, de reproduire ou de vérifier nos recherches.",
        ],
        cta: { label: "Notre méthodologie", to: ROUTES.methodologie },
      },
      {
        title: "5. Indépendance éditoriale",
        paras: [
          "SaoCheck est une initiative de WenakLabs. Cette relation institutionnelle est clairement indiquée sur notre site afin que le public puisse comprendre notre organisation.",
          "Les financements, partenariats ou collaborations qui soutiennent les activités de SaoCheck ne déterminent pas les conclusions de nos vérifications.",
          "Les partenaires financiers ou institutionnels ne choisissent pas les verdicts et n'interviennent pas dans la décision éditoriale concernant les conclusions publiées.",
          "Le travail éditorial est réalisé selon les procédures internes de SaoCheck et repose sur les éléments de preuve disponibles.",
        ],
      },
      {
        title: "6. Droit de réponse et possibilité de fournir des preuves",
        paras: [
          "Lorsqu'une vérification concerne une déclaration attribuable à une personne ou une organisation, nous cherchons, lorsque cela est possible et pertinent, à lui donner la possibilité de présenter les éléments permettant de soutenir son affirmation.",
          "Une réponse reçue est examinée selon les mêmes standards que les autres éléments de preuve.",
          "Le fait qu'une personne ou une organisation conteste notre conclusion ne signifie pas automatiquement que celle-ci sera modifiée. Toute modification repose sur l'examen des éléments fournis.",
        ],
      },
      {
        title: "7. Transparence sur nos erreurs",
        paras: [
          "SaoCheck reconnaît qu'aucun travail journalistique ou de vérification n'est exempt d'erreur.",
          "Lorsqu'une erreur factuelle significative est identifiée, nous nous engageons à la corriger de manière visible et transparente. Les modifications importantes sont signalées aux lecteurs conformément à notre Politique de correction.",
        ],
        cta: { label: "Politique de correction", to: ROUTES.politiqueCorrection },
      },
      {
        title: "8. Notre responsabilité envers le public",
        paras: ["Notre responsabilité première est envers les lecteurs et les utilisateurs de nos contenus."],
        list: {
          intro: "Nous encourageons chacun à :",
          items: [
            "consulter les sources ;",
            "lire le contexte complet d'une vérification ;",
            "nous signaler une éventuelle erreur ;",
            "nous transmettre des éléments susceptibles d'améliorer une vérification ;",
            "éviter de partager une information avant de l'avoir vérifiée.",
          ],
        },
        after: ["La transparence n'est pas seulement un principe : elle fait partie de notre méthode de travail."],
      },
    ],
  },

  en: {
    title: "Our principles",
    subtitle: "Our editorial independence",
    principlesTitle: "Our eight principles",
    blocks: [
      {
        title: "Our commitment",
        paras: [
          "The credibility of fact-checking depends as much on the quality of the research as on the independence, transparency and consistency of the editorial process.",
          "SaoCheck is committed to carrying out its fact-checking work according to the principles of non-partisanship, fairness, transparency, accuracy and editorial accountability.",
          "These principles are in line with international fact-checking best practice, in particular as defined by the International Fact-Checking Network (IFCN).",
        ],
      },
      {
        title: "1. Non-partisanship and fairness",
        paras: [
          "SaoCheck does not support any political party, candidate or political movement.",
          "We do not seek to defend or attack any person or organisation.",
          "The same claim must be held to the same verification standards, whoever made it.",
        ],
        highlight: "Our conclusions are determined by the evidence, not by who the person concerned is.",
        after: ["We also try to avoid systematically focusing our fact-checks on a single side or a single category of actors."],
      },
      {
        title: "2. Facts before opinions",
        paras: [
          "Our work focuses mainly on claims presented as verifiable facts.",
          "We do not try to determine whether an opinion, a political preference or a personal interpretation is “true” or “false”.",
          "When we check a statement, we try to determine what the available evidence actually establishes.",
        ],
      },
      {
        title: "3. Transparency of sources",
        paras: [
          "Our readers must be able to understand what information a conclusion is based on.",
          "As far as possible, we therefore state the sources used for our fact-checks and provide links so that they can be consulted.",
          "When a person's safety or a legitimate reason prevents a source from being made public, we give as much information as possible without compromising their safety.",
          "Where relevant, we also distinguish between primary sources, secondary sources and expert sources.",
        ],
      },
      {
        title: "4. Transparency of methodology",
        paras: [
          "We explain publicly how we select, research, write, review, publish and correct our fact-checks.",
          "This transparency allows readers to understand our approach and, where possible, to reproduce or check our research.",
        ],
        cta: { label: "Our methodology", to: ROUTES.methodologie },
      },
      {
        title: "5. Editorial independence",
        paras: [
          "SaoCheck is an initiative of WenakLabs. This institutional relationship is clearly stated on our website so that the public can understand how we are organised.",
          "The funding, partnerships or collaborations that support SaoCheck's activities do not determine the conclusions of our fact-checks.",
          "Financial or institutional partners do not choose verdicts and play no part in editorial decisions on the conclusions published.",
          "Editorial work is carried out according to SaoCheck's internal procedures and is based on the available evidence.",
        ],
      },
      {
        title: "6. Right of reply and opportunity to provide evidence",
        paras: [
          "When a fact-check concerns a statement attributable to a person or organisation, we try, where possible and relevant, to give them the opportunity to present evidence supporting their claim.",
          "Any response received is examined to the same standards as the rest of the evidence.",
          "A person or organisation disputing our conclusion does not automatically mean it will be changed. Any change is based on an examination of the evidence provided.",
        ],
      },
      {
        title: "7. Transparency about our mistakes",
        paras: [
          "SaoCheck recognises that no journalistic or fact-checking work is free from error.",
          "When a significant factual error is identified, we undertake to correct it visibly and transparently. Significant changes are flagged to readers in line with our Corrections policy.",
        ],
        cta: { label: "Corrections policy", to: ROUTES.politiqueCorrection },
      },
      {
        title: "8. Our responsibility to the public",
        paras: ["Our first responsibility is to the readers and users of our content."],
        list: {
          intro: "We encourage everyone to:",
          items: [
            "consult the sources;",
            "read the full context of a fact-check;",
            "report any possible error to us;",
            "send us anything that could improve a fact-check;",
            "avoid sharing information before checking it.",
          ],
        },
        after: ["Transparency is not just a principle: it is part of the way we work."],
      },
    ],
  },

  ar: {
    title: "مبادئنا",
    subtitle: "استقلاليتنا التحريرية",
    principlesTitle: "مبادئنا الثمانية",
    blocks: [
      {
        title: "التزامنا",
        paras: [
          "تقوم مصداقية التحقق من الأخبار على جودة البحث بقدر ما تقوم على استقلالية العملية التحريرية وشفافيتها واتّساقها.",
          "تلتزم SaoCheck بممارسة أنشطة التحقق وفق مبادئ عدم الانحياز الحزبي، والإنصاف، والشفافية، والدقة، والمسؤولية التحريرية.",
          "وتندرج هذه المبادئ ضمن الممارسات الدولية الفضلى في مجال التحقق من الأخبار، ولا سيما تلك التي حدّدتها الشبكة الدولية لتدقيق الحقائق (IFCN).",
        ],
      },
      {
        title: "1. عدم الانحياز والإنصاف",
        paras: [
          "لا تدعم SaoCheck أي حزب سياسي أو مرشح أو حركة سياسية.",
          "ولا نسعى إلى الدفاع عن أي شخص أو منظمة أو مهاجمتهما.",
          "ويجب أن يخضع الادعاء نفسه لمعايير التحقق نفسها، أيًّا كان صاحبه.",
        ],
        highlight: "الأدلة هي التي تحدّد استنتاجاتنا، لا هوية الشخص المعني.",
        after: ["ونحرص كذلك على تجنّب تركيز تحققاتنا بشكل منهجي على طرف واحد أو فئة واحدة من الفاعلين."],
      },
      {
        title: "2. الوقائع قبل الآراء",
        paras: [
          "ينصبّ عملنا أساسًا على الادعاءات المقدَّمة بوصفها وقائع قابلة للتحقق.",
          "ولا نسعى إلى الحكم على رأي أو تفضيل سياسي أو تفسير شخصي بأنه «صحيح» أو «خاطئ».",
          "وعندما نتحقق من تصريح، نسعى إلى تحديد ما تسمح العناصر المتاحة بإثباته فعلًا.",
        ],
      },
      {
        title: "3. شفافية المصادر",
        paras: [
          "يجب أن يتمكّن قرّاؤنا من فهم المعلومات التي يستند إليها أي استنتاج.",
          "لذلك نذكر، قدر الإمكان، المصادر التي استخدمناها في تحققاتنا، ونوفّر الروابط التي تتيح الاطلاع عليها.",
          "وعندما تحول سلامة شخص ما أو سبب مشروع دون الكشف عن مصدر، نقدّم أكبر قدر ممكن من المعلومات دون تعريض سلامته للخطر.",
          "ونميّز كذلك، عند الاقتضاء، بين المصادر الأولية والمصادر الثانوية ومصادر الخبرة.",
        ],
      },
      {
        title: "4. شفافية المنهجية",
        paras: [
          "نشرح علنًا كيف نختار تحققاتنا ونبحث فيها ونكتبها ونراجعها وننشرها ونصحّحها.",
          "وتتيح هذه الشفافية للقرّاء فهم طريقتنا في العمل، وإعادة أبحاثنا أو التحقق منها كلما أمكن ذلك.",
        ],
        cta: { label: "منهجيتنا", to: ROUTES.methodologie },
      },
      {
        title: "5. الاستقلالية التحريرية",
        paras: [
          "SaoCheck مبادرة من WenakLabs. وهذه العلاقة المؤسسية مذكورة بوضوح على موقعنا ليفهم الجمهور طريقة تنظيمنا.",
          "لا تحدّد أوجه التمويل أو الشراكات أو التعاون التي تدعم أنشطة SaoCheck نتائج تحققاتنا.",
          "ولا يختار الشركاء الماليون أو المؤسسيون الأحكام، ولا يتدخّلون في القرار التحريري المتعلق بالاستنتاجات المنشورة.",
          "ويُنجَز العمل التحريري وفق الإجراءات الداخلية لـSaoCheck، ويستند إلى الأدلة المتاحة.",
        ],
      },
      {
        title: "6. حق الرد وإمكانية تقديم الأدلة",
        paras: [
          "عندما يتعلق التحقق بتصريح منسوب إلى شخص أو منظمة، نسعى، كلما كان ذلك ممكنًا ومناسبًا، إلى منحه فرصة تقديم العناصر التي تدعم ادعاءه.",
          "ويُدرس أي رد نتلقّاه وفق المعايير نفسها المطبَّقة على باقي الأدلة.",
          "ولا يعني اعتراض شخص أو منظمة على استنتاجنا أنه سيُعدَّل تلقائيًا. فأي تعديل يستند إلى دراسة العناصر المقدَّمة.",
        ],
      },
      {
        title: "7. الشفافية بشأن أخطائنا",
        paras: [
          "تقرّ SaoCheck بأنه لا يوجد عمل صحفي أو عمل تحقق يخلو من الخطأ.",
          "وعندما يُكتشف خطأ واقعي جوهري، نلتزم بتصحيحه بشكل واضح وشفاف. ويُنبَّه القرّاء إلى التعديلات المهمة وفق سياسة التصحيح الخاصة بنا.",
        ],
        cta: { label: "سياسة التصحيح", to: ROUTES.politiqueCorrection },
      },
      {
        title: "8. مسؤوليتنا تجاه الجمهور",
        paras: ["مسؤوليتنا الأولى هي تجاه قرّاء محتوياتنا ومستخدميها."],
        list: {
          intro: "ونشجّع الجميع على:",
          items: [
            "الرجوع إلى المصادر؛",
            "قراءة السياق الكامل لأي تحقق؛",
            "إبلاغنا بأي خطأ محتمل؛",
            "إرسال أي عناصر قد تحسّن تحققًا ما؛",
            "تجنّب مشاركة أي معلومة قبل التحقق منها.",
          ],
        },
        after: ["الشفافية ليست مجرد مبدأ: إنها جزء من طريقة عملنا."],
      },
    ],
  },
};
