import type { EditorialRole } from "../../data/editorialTeam";
import type { Localized } from "../../i18n/localized";

// Page « Équipe éditoriale ». Les fiches des membres viennent de data/editorialTeam.ts.

export type EquipeContent = {
  title: string;
  subtitle: string;
  emptyBefore: string;
  emptyLink: string;
  emptyAfter: string;
  stats: { members: string };
  teamTitle: string;
  filterLabel: string;
  allTeam: string;
  /** Mise en avant d'un membre et liste de toute l'équipe. */
  teamIntro: string;
  highlightsTitle: string;
  membersSubtitle: string;
  showProfile: string;
  profileShown: string;
  processTitle: string;
  processSubtitle: string;
  /** Rôle de chaque niveau de responsabilité, du fact-checker à la rédaction en chef. */
  roleDescriptions: Record<EditorialRole, string>;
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
    stats: { members: "membres" },
    teamTitle: "Notre équipe",
    filterLabel: "Filtrer par rôle",
    allTeam: "Toute l'équipe",
    teamIntro: "Journalistes, vérificateurs et formateurs : les personnes qui recherchent les preuves, relisent et publient chaque vérification.",
    highlightsTitle: "En bref",
    membersSubtitle: "Cliquez sur un membre pour afficher sa présentation complète.",
    showProfile: "Voir le profil",
    profileShown: "Profil affiché",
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
    stats: { members: "members" },
    teamTitle: "Our team",
    filterLabel: "Filter by role",
    allTeam: "Whole team",
    teamIntro: "Journalists, fact-checkers and trainers: the people who look for evidence, review and publish every fact-check.",
    highlightsTitle: "At a glance",
    membersSubtitle: "Click a team member to see their full profile.",
    showProfile: "View profile",
    profileShown: "Profile shown",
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
    stats: { members: "أعضاء" },
    teamTitle: "فريقنا",
    filterLabel: "التصفية حسب الدور",
    allTeam: "الفريق كاملًا",
    teamIntro: "صحفيون ومدققو معلومات ومدرّبون: الأشخاص الذين يبحثون عن الأدلة ويراجعون كل تحقق وينشرونه.",
    highlightsTitle: "باختصار",
    membersSubtitle: "انقر على أحد الأعضاء لعرض تعريفه الكامل.",
    showProfile: "عرض التعريف",
    profileShown: "التعريف المعروض",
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
