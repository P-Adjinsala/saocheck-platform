import type { ReactNode } from "react";
import { Link } from "react-router-dom";

/* Petits éléments partagés par les pages du portail public.
 * Ils remplacent les SVG et les boutons copiés-collés dans chaque section,
 * sans changer leur apparence. */

type IconProps = { className?: string };

function Svg({ className = "h-4 w-4", strokeWidth = 2, children }: IconProps & { strokeWidth?: number; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function ArrowRightIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Svg>
  );
}

export function ArrowUpRightIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M7 17 17 7M8 7h9v9" />
    </Svg>
  );
}

export function PlusIcon({ className }: IconProps) {
  return (
    <Svg className={className} strokeWidth={2.2}>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  );
}

/* Bouton-lien en pilule avec pastille fléchée (« Voir toutes les vérifications »…).
 * - dark  : fond gris foncé, pastille rouge (sections claires)
 * - light : fond blanc, texte rouge (sections sombres) */
const PILL_STYLES = {
  dark: { pill: "bg-gray-900 text-white", dot: "bg-brand-red" },
  light: { pill: "bg-white text-brand-red", dot: "bg-brand-red text-white" },
} as const;

export function PillLink({ to, children, variant = "dark" }: { to: string; children: ReactNode; variant?: keyof typeof PILL_STYLES }) {
  const style = PILL_STYLES[variant];
  return (
    <Link
      to={to}
      className={`group inline-flex items-center gap-3 rounded-full py-1.5 pl-7 pr-1.5 text-sm font-semibold shadow-lg transition duration-300 hover:-translate-y-0.5 hover:shadow-xl ${style.pill}`}
    >
      {children}
      <span
        aria-hidden="true"
        className={`flex h-9 w-9 items-center justify-center rounded-full transition-transform duration-300 group-hover:translate-x-1 ${style.dot}`}
      >
        <ArrowRightIcon />
      </span>
    </Link>
  );
}
