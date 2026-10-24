/* Configuration partagée de la navigation du tableau de bord.
 * Utilisée par la barre latérale, le titre du header et la recherche rapide. */

export interface NavItem {
  to: string;
  /** Clé de traduction du libellé. */
  labelKey: string;
  /** Libellé français utilisé si la clé manque. */
  fallback: string;
  icon: string;
  /** Pastille de compteur (ex. nouvelles alertes). */
  badge?: number;
}

export const MAIN_NAV: NavItem[] = [
  { to: "/dashboard", labelKey: "navigation.dashboard", fallback: "Tableau de bord", icon: "fa-solid fa-chart-pie" },
  { to: "/veille", labelKey: "navigation.monitoring", fallback: "Veille", icon: "fa-solid fa-satellite-dish", badge: 3 },
  { to: "/investigations", labelKey: "navigation.investigations", fallback: "Investigations", icon: "fa-solid fa-magnifying-glass" },
  { to: "/publications", labelKey: "navigation.publications", fallback: "Publications", icon: "fa-solid fa-newspaper" },
  { to: "/sources", labelKey: "navigation.sources", fallback: "Sources", icon: "fa-solid fa-layer-group" },
  { to: "/administration", labelKey: "navigation.administration", fallback: "Administration", icon: "fa-solid fa-shield-halved" },
];

export const SECONDARY_NAV: NavItem[] = [
  { to: "/portail", labelKey: "navigation.publicPortal", fallback: "Portail public", icon: "fa-solid fa-globe" },
  { to: "/parametres", labelKey: "navigation.settings", fallback: "Paramètres", icon: "fa-solid fa-gear" },
];

/** Actions proposées par la recherche rapide (Ctrl + K). */
export const QUICK_ACTIONS: NavItem[] = [
  { to: "/soumettre", labelKey: "header.submitFact", fallback: "Soumettre un fait", icon: "fa-solid fa-plus" },
  { to: "/sources/nouvelle", labelKey: "header.actions.linkSource", fallback: "Lier une source", icon: "fa-solid fa-link" },
  { to: "/administration/utilisateurs/nouveau", labelKey: "header.actions.newMember", fallback: "Ajouter un membre", icon: "fa-solid fa-user-plus" },
];

/** Titre de la page courante : on retient le préfixe de route le plus long. */
export const PAGE_TITLES: { prefix: string; labelKey: string; fallback: string }[] = [
  ...MAIN_NAV.map((item) => ({ prefix: item.to, labelKey: item.labelKey, fallback: item.fallback })),
  { prefix: "/parametres", labelKey: "navigation.settings", fallback: "Paramètres" },
  { prefix: "/soumettre", labelKey: "header.submitFact", fallback: "Soumettre un fait" },
  { prefix: "/sources/nouvelle", labelKey: "header.actions.linkSource", fallback: "Lier une source" },
  { prefix: "/administration/utilisateurs", labelKey: "header.titles.member", fallback: "Membre de l'équipe" },
];
