import { ROUTES } from "../../constants/editorial";

/* Menu du portail public (cahier, section 6) : cinq entrées visibles,
 * dont deux listes déroulantes. Les libellés passent par la traduction
 * (clé + texte français de repli). */

export interface PortalLink {
  to: string;
  key: string;
  fallback: string;
  icon: string;
  /** Courte description affichée dans le menu déroulant. */
  descKey?: string;
  desc?: string;
}

export interface PortalNavItem {
  key: string;
  fallback: string;
  to?: string;
  children?: PortalLink[];
}

export const PORTAL_NAV: PortalNavItem[] = [
  { key: "portal.nav.verifications", fallback: "Vérifications", to: ROUTES.verifications },
  { key: "portal.nav.education", fallback: "Éducation aux médias", to: ROUTES.education },
  { key: "portal.nav.activities", fallback: "Nos activités", to: ROUTES.activites },
  {
    key: "portal.nav.howWeWork",
    fallback: "Comment nous travaillons",
    children: [
      {
        to: ROUTES.methodologie,
        key: "portal.nav.methodology",
        fallback: "Notre méthodologie",
        icon: "fa-solid fa-diagram-project",
        descKey: "portal.nav.methodologyDesc",
        desc: "Les étapes de chaque vérification",
      },
      {
        to: ROUTES.verdicts,
        key: "portal.nav.verdicts",
        fallback: "Nos verdicts",
        icon: "fa-solid fa-scale-balanced",
        descKey: "portal.nav.verdictsDesc",
        desc: "Huit verdicts, définis avec précision",
      },
      {
        to: ROUTES.sources,
        key: "portal.nav.sources",
        fallback: "Nos sources",
        icon: "fa-solid fa-book-open",
        descKey: "portal.nav.sourcesDesc",
        desc: "Comment nous choisissons nos sources",
      },
      {
        to: ROUTES.principes,
        key: "portal.nav.principles",
        fallback: "Nos principes",
        icon: "fa-solid fa-shield-halved",
        descKey: "portal.nav.principlesDesc",
        desc: "Indépendance, rigueur, transparence",
      },
      {
        to: ROUTES.politiqueCorrection,
        key: "portal.nav.correctionPolicy",
        fallback: "Politique de correction",
        icon: "fa-solid fa-pen-to-square",
        descKey: "portal.nav.correctionPolicyDesc",
        desc: "Comment nous corrigeons nos erreurs",
      },
      {
        to: ROUTES.observatoire,
        key: "portal.nav.corrections",
        fallback: "Observatoire et corrections",
        icon: "fa-solid fa-chart-column",
        descKey: "portal.nav.correctionsDesc",
        desc: "La veille en chiffres et nos corrections",
      },
    ],
  },
  {
    key: "portal.nav.about",
    fallback: "À propos",
    children: [
      {
        to: ROUTES.aPropos,
        key: "portal.nav.whoWeAre",
        fallback: "Qui sommes-nous ?",
        icon: "fa-solid fa-circle-info",
        descKey: "portal.nav.whoWeAreDesc",
        desc: "Notre mission et nos valeurs",
      },
      {
        to: ROUTES.saocheckWenaklabs,
        key: "portal.nav.wenaklabs",
        fallback: "SaoCheck et WenakLabs",
        icon: "fa-solid fa-sitemap",
        descKey: "portal.nav.wenaklabsDesc",
        desc: "Une initiative, un cadre éditorial propre",
      },
      {
        to: ROUTES.equipe,
        key: "portal.nav.team",
        fallback: "Équipe éditoriale",
        icon: "fa-solid fa-users",
        descKey: "portal.nav.teamDesc",
        desc: "Les personnes derrière les vérifications",
      },
      {
        to: ROUTES.partenaires,
        key: "portal.nav.partners",
        fallback: "Partenaires",
        icon: "fa-solid fa-handshake",
        descKey: "portal.nav.partnersDesc",
        desc: "Ceux qui travaillent avec nous",
      },
      {
        to: ROUTES.financement,
        key: "portal.nav.funding",
        fallback: "Financement et transparence",
        icon: "fa-solid fa-hand-holding-dollar",
        descKey: "portal.nav.fundingDesc",
        desc: "Qui nous finance, et comment",
      },
      {
        to: ROUTES.contact,
        key: "portal.nav.contact",
        fallback: "Contact",
        icon: "fa-solid fa-envelope",
        descKey: "portal.nav.contactDesc",
        desc: "Écrire à l'équipe SaoCheck",
      },
    ],
  },
];

export const PORTAL_LANGUAGES = [
  { value: "fr", code: "FR", label: "Français" },
  { value: "en", code: "EN", label: "English" },
  { value: "ar", code: "AR", label: "العربية" },
] as const;

export function isActivePath(pathname: string, to: string): boolean {
  return pathname === to || pathname.startsWith(`${to}/`);
}
