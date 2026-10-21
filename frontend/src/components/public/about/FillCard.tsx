import { Link } from "react-router-dom";

// Carte interactive : elle se soulève et se remplit de rouge au survol.
export default function FillCard({
  title,
  text,
  icon,
  badge,
  to,
  direction = "up",
}: {
  title: string;
  text?: string;
  icon?: string; // nom d'icône Material Symbols
  badge?: string;
  to?: string;
  direction?: "up" | "left";
}) {
  const fill =
    direction === "up"
      ? "translate-y-full group-hover:translate-y-0"
      : "origin-left scale-x-0 group-hover:scale-x-100";

  const content = (
    <>
      <span
        aria-hidden="true"
        className={`absolute inset-0 bg-gradient-to-br from-brand-red to-red-900 transition-transform duration-500 ease-out ${fill}`}
      />
      <span className="relative flex items-start justify-between gap-4">
        {icon ? (
          <span
            aria-hidden="true"
            className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-brand-red shadow-sm transition duration-500 group-hover:rotate-6"
          >
            <span className="material-symbols-outlined" style={{ fontSize: "26px" }}>
              {icon}
            </span>
          </span>
        ) : (
          <span />
        )}
        {badge && (
          <span className="font-display text-sm font-bold text-gray-300 transition-colors duration-500 group-hover:text-white/60">
            {badge}
          </span>
        )}
      </span>
      <span className="relative mt-4 block font-display text-lg font-bold leading-6 text-gray-900 transition-colors duration-500 group-hover:text-white">
        {title}
      </span>
      {text && (
        <span className="relative mt-2 block text-sm leading-6 text-gray-600 transition-colors duration-500 group-hover:text-white/90">
          {text}
        </span>
      )}
      {to && (
        <span className="relative mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-red transition-colors duration-500 group-hover:text-white">
          Découvrir
          <svg viewBox="0 0 24 24" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
      )}
    </>
  );

  const className =
    "group relative flex h-full flex-col overflow-hidden rounded-2xl bg-gray-50 p-6 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1.5 hover:shadow-xl";

  return to ? (
    <Link to={to} className={className}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}
