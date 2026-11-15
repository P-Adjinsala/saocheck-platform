import type { CSSProperties } from "react";

/*
 * Icônes du portail, en Font Awesome (déjà chargé sur tout le site).
 *
 * Les contenus et la base de données gardent les anciens noms d'icônes (« lightbulb », « school »…),
 * hérités de Material Symbols : ce composant les traduit. Plus aucune icône ne dépend de Google Fonts,
 * qui pouvait charger mal ou être bloqué et afficher les noms en toutes lettres.
 */
const FONT_AWESOME: Record<string, string> = {
  balance: "fa-scale-balanced",
  bar_chart: "fa-chart-column",
  campaign: "fa-bullhorn",
  description: "fa-file-lines",
  edit_note: "fa-pen-to-square",
  fact_check: "fa-list-check",
  flag: "fa-flag",
  folder_special: "fa-folder-open",
  forum: "fa-comments",
  gavel: "fa-gavel",
  groups: "fa-users",
  handshake: "fa-handshake",
  hub: "fa-diagram-project",
  image_search: "fa-images",
  inventory_2: "fa-box-archive",
  lightbulb: "fa-lightbulb",
  mail: "fa-envelope",
  menu_book: "fa-book-open",
  newspaper: "fa-newspaper",
  policy: "fa-user-shield",
  psychology_alt: "fa-brain",
  school: "fa-graduation-cap",
  shield: "fa-shield-halved",
  smart_toy: "fa-robot",
  source: "fa-link",
  task_alt: "fa-circle-check",
  travel_explore: "fa-earth-africa",
  videocam: "fa-video",
  visibility: "fa-eye",
};

export function portalIconClass(name: string | null | undefined): string {
  return FONT_AWESOME[name ?? ""] ?? "fa-circle-info";
}

export default function PortalIcon({ name, className = "", style }: { name: string | null | undefined; className?: string; style?: CSSProperties }) {
  return <i className={`fa-solid ${portalIconClass(name)} ${className}`.trim()} style={style} aria-hidden="true" />;
}
