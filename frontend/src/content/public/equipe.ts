import type { TeamRole } from "../../data/editorialTeam";
import type { Localized } from "../../i18n/localized";

// Page « Équipe éditoriale ». Les fiches des membres viennent de data/editorialTeam.ts.

export type EquipeContent = {
  title: string;
  subtitle: string;
  emptyBefore: string;
  emptyLink: string;
  emptyAfter: string;
  stats: { members: string; factCheckers: string; editors: string; chief: string };
  teamTitle: string;
  filterLabel: string;
  allTeam: string;
  processTitle: string;
  processSubtitle: string;
  /** Rôle de chaque niveau de responsabilité, du fact-checker à la rédaction en chef. */
  roleDescriptions: Record<TeamRole, string>;
  contactTitle: string;
  contactText: string;
  contactCta: string;
};

export const equipeContent: Localized<EquipeContent> = {
  fr: {
    title: "Équipe éditoriale",
    subtitle: "Les personnes qui jouent un rôle significatif dans la production éditoriale de SaoCheck.",
    emptyBefore: "La présentation de l'équipe éditoriale sera publiée prochainement. En attendant, consultez notre ",
    emptyLink: "organisation éditoriale",
    emptyAfter: ".",
    stats: { members: "membres", factCheckers: "fact-checkers", editors: "éditeurs", chief: "rédaction en chef" },
    teamTitle: "Notre équipe",
    filterLabel: "Filtrer par rôle",
    allTeam: "Toute l'équipe",
    processTitle: "De la vérification à la publication",
    processSubtitle: "Chaque vérification passe par trois niveaux de responsabilité avant d'être mise en ligne.",
    roleDescriptions: {
      "fact-checker": "Recherche les preuves, consulte les sources et vérifie l'affirmation.",
      editeur: "Relit la vérification, contrôle les sources et valide les conclusions.",
      "redacteur-en-chef": "Garantit la rigueur, l'équité et l'indépendance éditoriale avant publication.",
    },
    contactTitle: "Une question à la rédaction ?",
    contactText: "Journalistes, médias ou lecteurs : écrivez à l'équipe éditoriale.",
    contactCta: "Contacter la rédaction",
  },
  en: {
    title: "Editorial team",
    subtitle: "The people who play a significant role in SaoCheck's editorial output.",
    emptyBefore: "The editorial team will be presented here soon. In the meantime, see our ",
    emptyLink: "editorial organisation",
    emptyAfter: ".",
    stats: { members: "members", factCheckers: "fact-checkers", editors: "editors", chief: "editor-in-chief" },
    teamTitle: "Our team",
    filterLabel: "Filter by role",
    allTeam: "Whole team",
    processTitle: "From fact-check to publication",
    processSubtitle: "Every fact-check goes through three levels of responsibility before it goes online.",
    roleDescriptions: {
      "fact-checker": "Looks for evidence, consults sources and checks the claim.",
      editeur: "Reviews the fact-check, checks the sources and approves the conclusions.",
      "redacteur-en-chef": "Guarantees rigour, fairness and editorial independence before publication.",
    },
    contactTitle: "A question for the newsroom?",
    contactText: "Journalists, media outlets or readers: write to the editorial team.",
    contactCta: "Contact the newsroom",
  },
  ar: {
    title: "فريق التحرير",
    subtitle: "الأشخاص الذين يؤدّون دورًا مهمًا في الإنتاج التحريري لـSaoCheck.",
    emptyBefore: "سيُنشر تقديم فريق التحرير قريبًا. وفي الأثناء، اطّلع على ",
    emptyLink: "تنظيمنا التحريري",
    emptyAfter: ".",
    stats: { members: "أعضاء", factCheckers: "مدققو معلومات", editors: "محرّرون", chief: "رئاسة التحرير" },
    teamTitle: "فريقنا",
    filterLabel: "التصفية حسب الدور",
    allTeam: "الفريق كاملًا",
    processTitle: "من التحقق إلى النشر",
    processSubtitle: "يمرّ كل تحقق بثلاثة مستويات من المسؤولية قبل نشره.",
    roleDescriptions: {
      "fact-checker": "يبحث عن الأدلة، ويرجع إلى المصادر، ويتحقق من الادعاء.",
      editeur: "يراجع التحقق، ويدقّق المصادر، ويعتمد الاستنتاجات.",
      "redacteur-en-chef": "يضمن الدقة والإنصاف والاستقلالية التحريرية قبل النشر.",
    },
    contactTitle: "هل لديك سؤال لهيئة التحرير؟",
    contactText: "صحفيون أو وسائل إعلام أو قرّاء: راسلوا فريق التحرير.",
    contactCta: "تواصل مع هيئة التحرير",
  },
};
