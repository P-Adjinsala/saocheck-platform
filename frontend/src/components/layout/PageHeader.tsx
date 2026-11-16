import type { ReactNode } from "react";

/**
 * En-tête commun des pages du tableau de bord : (fil d'Ariane) · petit titre · titre · une ligne d'explication,
 * actions à droite. Un seul modèle pour toutes les pages, sans bandeau coloré.
 *
 * Sur téléphone, la barre du haut affiche déjà le nom de la page : le titre reste lisible par les lecteurs
 * d'écran mais n'est pas répété à l'écran.
 */
export default function PageHeader({
  title,
  subtitle,
  kicker,
  breadcrumb,
  meta,
  actions,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Petit titre au-dessus (rubrique). */
  kicker?: ReactNode;
  /** Fil d'Ariane (pages secondaires : Lier une source, Ajouter un membre…). */
  breadcrumb?: ReactNode;
  /** Informations courtes sous l'explication (état, date, moteur d'analyse…). */
  meta?: ReactNode;
  /** Boutons à droite (à gauche, sous le texte, sur petit écran). */
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        {breadcrumb && (
          <nav aria-label="Fil d'Ariane" className="mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold text-gray-500">
            {breadcrumb}
          </nav>
        )}
        {kicker && <p className="text-xs font-bold uppercase tracking-widest text-gray-500 max-sm:hidden">{kicker}</p>}
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-gray-900 max-sm:sr-only md:text-4xl">
          {title}
        </h1>
        {subtitle && <p className="mt-1.5 max-w-2xl text-sm text-gray-500">{subtitle}</p>}
        {meta && <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-gray-500">{meta}</div>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div>}
    </header>
  );
}

/** Petite étiquette d'état pour la ligne `meta` de l'en-tête. */
export function HeaderChip({ icon, children, tone = "gray" }: { icon?: string; children: ReactNode; tone?: "gray" | "green" | "amber" }) {
  const tones = {
    gray: "bg-white text-gray-700 ring-gray-200",
    green: "bg-green-50 text-green-700 ring-green-200",
    amber: "bg-amber-50 text-amber-700 ring-amber-200",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.6875rem] font-bold ring-1 ${tones[tone]}`}>
      {icon && <i className={`fa-solid ${icon} text-[0.625rem]`} aria-hidden="true" />}
      {children}
    </span>
  );
}
