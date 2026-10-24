import type { Localized } from "../../i18n/localized";

// Texte rédigé à partir des pages Méthodologie et Principes du cahier de contenu.
// Le cahier ne fournit que le plan de cette page (section 27) : le texte est à valider
// par SaoCheck avant publication.

type SourceType = { icon: string; title: string; text: string };

export type SourcesContent = {
  title: string;
  subtitle: string;
  bannerTitle: string;
  bannerText: string;
  typesTitle: string;
  types: SourceType[];
  limitsBadge: string;
  limitsTitle: string;
  limits: string[];
  methodNoteBefore: string;
  methodNoteLink: string;
  methodNoteAfter: string;
};

/* Icônes Material Symbols, identiques dans toutes les langues (même ordre que `types`). */
const ICONS = ["description", "bar_chart", "gavel", "school", "newspaper", "inventory_2", "forum"];
const withIcons = (types: Omit<SourceType, "icon">[]): SourceType[] =>
  types.map((type, index) => ({ ...type, icon: ICONS[index] ?? "source" }));

export const sourcesContent: Localized<SourcesContent> = {
  fr: {
    title: "Nos sources",
    subtitle: "Une vérification doit pouvoir être vérifiée.",
    bannerTitle: "Une vérification doit pouvoir être vérifiée.",
    bannerText:
      "SaoCheck s'efforce de fournir à ses lecteurs les informations nécessaires pour comprendre et, lorsque cela est possible, reproduire les démarches ayant conduit à nos conclusions.",
    typesTitle: "Les sources que nous utilisons",
    types: withIcons([
      {
        title: "Sources primaires",
        text: "Nous privilégions, lorsque cela est possible, les sources primaires et directement vérifiables : le document original, la déclaration d'origine, la publication initiale ou les données brutes.",
      },
      {
        title: "Données",
        text: "Lorsque nous utilisons des données statistiques, des bases de données ou des rapports institutionnels, nous évaluons notamment la méthodologie utilisée pour les produire et leur date de publication.",
      },
      {
        title: "Documents officiels",
        text: "Les documents officiels, les textes juridiques et les déclarations publiques font partie des éléments de preuve que nous consultons, et que nous citons avec un lien lorsque cela est possible.",
      },
      {
        title: "Experts",
        text: "Selon le sujet, nous pouvons consulter des personnes compétentes ou des publications scientifiques. Nous distinguons les sources d'expertise des sources primaires et secondaires.",
      },
      {
        title: "Sources secondaires",
        text: "Les sources médiatiques reconnues et les autres sources secondaires peuvent aider à situer une information, mais nous cherchons à remonter aussi près que possible de la source originale.",
      },
      {
        title: "Archives",
        text: "Nous consultons des archives et conservons, lorsque cela est possible, une archive des publications vérifiées, afin que le lecteur puisse les consulter même si elles sont supprimées.",
      },
      {
        title: "Publications sur les réseaux sociaux",
        text: "Une publication sur les réseaux sociaux peut être l'objet de la vérification ou l'une de ses sources. Dans les deux cas, nous cherchons à retrouver la publication originale et à indiquer la plateforme, l'auteur et la date lorsque ces informations sont disponibles.",
      },
    ]),
    limitsBadge: "Garde-fous",
    limitsTitle: "Limites des sources",
    limits: [
      "Une information n'est pas considérée comme fiable uniquement parce qu'elle apparaît sur un site ou dans une publication. Nous évaluons l'origine de chaque source, sa fiabilité, sa date, sa cohérence avec d'autres sources et les éventuels intérêts susceptibles de l'influencer.",
      "Lorsque la sécurité d'une personne ou une raison légitime empêche de rendre une source publique, nous indiquons autant d'informations que possible sans compromettre sa sécurité.",
    ],
    methodNoteBefore: "Pour comprendre comment ces sources sont utilisées, consultez notre ",
    methodNoteLink: "méthodologie",
    methodNoteAfter: ".",
  },

  en: {
    title: "Our sources",
    subtitle: "A fact-check must itself be checkable.",
    bannerTitle: "A fact-check must itself be checkable.",
    bannerText:
      "SaoCheck strives to give its readers the information they need to understand and, where possible, reproduce the steps that led to our conclusions.",
    typesTitle: "The sources we use",
    types: withIcons([
      {
        title: "Primary sources",
        text: "Wherever possible, we favour primary sources that can be verified directly: the original document, the original statement, the first publication or the raw data.",
      },
      {
        title: "Data",
        text: "When we use statistics, databases or institutional reports, we assess in particular the methodology used to produce them and their publication date.",
      },
      {
        title: "Official documents",
        text: "Official documents, legal texts and public statements are among the evidence we consult, and we cite them with a link wherever possible.",
      },
      {
        title: "Experts",
        text: "Depending on the subject, we may consult qualified people or scientific publications. We distinguish expert sources from primary and secondary sources.",
      },
      {
        title: "Secondary sources",
        text: "Recognised media and other secondary sources can help put information in context, but we try to get as close as possible to the original source.",
      },
      {
        title: "Archives",
        text: "We consult archives and, wherever possible, keep an archived copy of the posts we check, so that readers can see them even if they are deleted.",
      },
      {
        title: "Social media posts",
        text: "A social media post may be the subject of a fact-check or one of its sources. Either way, we try to find the original post and to state the platform, author and date when this information is available.",
      },
    ]),
    limitsBadge: "Safeguards",
    limitsTitle: "The limits of sources",
    limits: [
      "Information is not considered reliable simply because it appears on a website or in a publication. We assess the origin of each source, its reliability, its date, its consistency with other sources and any interests that could influence it.",
      "When a person's safety or a legitimate reason prevents a source from being made public, we give as much information as possible without compromising their safety.",
    ],
    methodNoteBefore: "To understand how these sources are used, see our ",
    methodNoteLink: "methodology",
    methodNoteAfter: ".",
  },

  ar: {
    title: "مصادرنا",
    subtitle: "يجب أن يكون التحقق نفسه قابلًا للتحقق.",
    bannerTitle: "يجب أن يكون التحقق نفسه قابلًا للتحقق.",
    bannerText:
      "تسعى SaoCheck إلى تزويد قرّائها بالمعلومات اللازمة لفهم الخطوات التي قادت إلى استنتاجاتنا، وإعادتها بأنفسهم كلما أمكن ذلك.",
    typesTitle: "المصادر التي نستخدمها",
    types: withIcons([
      {
        title: "المصادر الأولية",
        text: "نفضّل، كلما أمكن، المصادر الأولية التي يمكن التحقق منها مباشرة: الوثيقة الأصلية، أو التصريح الأصلي، أو المنشور الأول، أو البيانات الخام.",
      },
      {
        title: "البيانات",
        text: "عندما نستخدم بيانات إحصائية أو قواعد بيانات أو تقارير مؤسسية، نقيّم على وجه الخصوص المنهجية المستخدمة في إنتاجها وتاريخ نشرها.",
      },
      {
        title: "الوثائق الرسمية",
        text: "الوثائق الرسمية والنصوص القانونية والتصريحات العامة من بين الأدلة التي نرجع إليها، ونستشهد بها مع رابط كلما أمكن ذلك.",
      },
      {
        title: "الخبراء",
        text: "بحسب الموضوع، قد نستشير أشخاصًا مختصين أو نرجع إلى منشورات علمية. ونميّز مصادر الخبرة عن المصادر الأولية والثانوية.",
      },
      {
        title: "المصادر الثانوية",
        text: "قد تساعد وسائل الإعلام المعروفة وغيرها من المصادر الثانوية على وضع المعلومة في سياقها، لكننا نسعى إلى الاقتراب قدر الإمكان من المصدر الأصلي.",
      },
      {
        title: "الأرشيف",
        text: "نرجع إلى الأرشيف، ونحتفظ كلما أمكن بنسخة مؤرشفة من المنشورات التي نتحقق منها، ليتمكّن القارئ من الاطلاع عليها حتى لو حُذفت.",
      },
      {
        title: "منشورات شبكات التواصل الاجتماعي",
        text: "قد يكون منشور على شبكات التواصل الاجتماعي موضوع التحقق أو أحد مصادره. وفي الحالتين، نسعى إلى العثور على المنشور الأصلي وذكر المنصة والكاتب والتاريخ متى توفّرت هذه المعلومات.",
      },
    ]),
    limitsBadge: "ضمانات",
    limitsTitle: "حدود المصادر",
    limits: [
      "لا تُعدّ المعلومة موثوقة لمجرد ظهورها في موقع أو منشور. فنحن نقيّم أصل كل مصدر، وموثوقيته، وتاريخه، واتّساقه مع مصادر أخرى، والمصالح التي قد تؤثّر فيه.",
      "وعندما تحول سلامة شخص ما أو سبب مشروع دون الكشف عن مصدر، نقدّم أكبر قدر ممكن من المعلومات دون تعريض سلامته للخطر.",
    ],
    methodNoteBefore: "لفهم كيفية استخدام هذه المصادر، اطّلع على ",
    methodNoteLink: "منهجيتنا",
    methodNoteAfter: ".",
  },
};
