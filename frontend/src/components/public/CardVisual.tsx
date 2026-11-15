/* ================================================================== */
/* Image d'une carte de vérification                                   */
/* ------------------------------------------------------------------ */
/* Affiche l'image de l'article ou, à défaut, un visuel gris sobre     */
/* (icône de la thématique et nom du site) au lieu d'un cadre vide.     */
/* Le parent fixe la taille (aspect-*, h-*, w-*) et l'arrondi.          */
/* ================================================================== */

const THEMATIQUE_ICONS: Record<string, string> = {
  "politique-gouvernance": "fa-landmark",
  sante: "fa-heart-pulse",
  economie: "fa-chart-line",
  education: "fa-graduation-cap",
  securite: "fa-shield-halved",
  "environnement-climat": "fa-leaf",
  societe: "fa-people-group",
  "droits-humains": "fa-scale-balanced",
  conflits: "fa-dove",
  elections: "fa-check-to-slot",
  genre: "fa-venus-mars",
};

export function thematiqueIcon(key?: string): string {
  return (key && THEMATIQUE_ICONS[key]) || "fa-magnifying-glass";
}

export default function CardVisual({
  image,
  alt = "",
  lang,
  thematique,
  compact = false,
  imageClassName = "",
}: {
  image?: string | null;
  alt?: string;
  lang?: string;
  thematique?: string;
  /** Petite vignette : icône seule, sans le nom du site. */
  compact?: boolean;
  /** Effet de survol de l'image (zoom), transmis tel quel. */
  imageClassName?: string;
}) {
  if (image) {
    return <img src={image} alt={alt} lang={lang} loading="lazy" className={`h-full w-full object-cover ${imageClassName}`} />;
  }
  return (
    <span
      aria-hidden="true"
      className="relative flex h-full w-full flex-col items-center justify-center gap-2 overflow-hidden bg-gradient-to-br from-gray-100 via-gray-200 to-gray-300"
    >
      <span className="absolute -right-8 -top-8 h-32 w-32 rounded-full border-[1.25rem] border-white/40" />
      <span className="absolute -bottom-10 -left-6 h-28 w-28 rounded-full bg-white/30" />
      <i
        className={`fa-solid ${thematiqueIcon(thematique)} relative text-gray-500 transition-transform duration-500 group-hover:scale-110 ${
          compact ? "text-xl" : "text-4xl"
        }`}
      />
      {!compact && (
        <span className="relative font-display text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">SaoCheck</span>
      )}
    </span>
  );
}
